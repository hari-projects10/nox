/*
 * Gati's robot, off the page's main thread.
 *
 * three.js loads, the scene builds, shaders compile and every frame draws
 * here, on the canvas the page hands over, so none of it can hold up the
 * page's scrolling (built on the page itself, it froze scrolling for close to
 * a second the moment a visitor headed for the section). The page sends what
 * the robot reads: sizes, scroll progress, the pointer, and when to run.
 */
import { createRobot, type FromRobot, type Robot, type RobotHost, type ToRobot } from "./gati-robot";

const scope = self as unknown as {
  onmessage: ((event: MessageEvent<ToRobot>) => void) | null;
  postMessage: (message: FromRobot) => void;
};

let robot: Robot | null = null;
let host: RobotHost | null = null;

scope.onmessage = ({ data }) => {
  switch (data.type) {
    /* Can this browser draw WebGL in a worker at all? Asked before the page
       hands its canvas over, since a handed-over canvas cannot come back. */
    case "probe": {
      let ok = false;
      try {
        const gl = new OffscreenCanvas(1, 1).getContext("webgl2");
        ok = gl !== null;
        gl?.getExtension("WEBGL_lose_context")?.loseContext();
      } catch {
        ok = false;
      }
      scope.postMessage({ type: "probe", ok });
      return;
    }

    case "init": {
      host = { ...data.host, canvas: data.canvas };
      try {
        robot = createRobot(host);
        robot.setSkill(data.skill);
        robot.setMood(data.mood);
        if (data.run) robot.start();
        void robot.ready.then(() => scope.postMessage({ type: "ready" }));
      } catch {
        robot = null;
        scope.postMessage({ type: "failed" });
      }
      return;
    }

    case "layout": {
      if (!host) return;
      host.size = data.size;
      host.view = data.view;
      host.cards = data.cards;
      host.progress = data.progress;
      robot?.resize();
      return;
    }

    case "progress": {
      if (host) host.progress = data.value;
      return;
    }

    case "pointer": {
      if (!host) return;
      host.pointer.x = data.x;
      host.pointer.y = data.y;
      return;
    }

    case "run": {
      if (data.on) robot?.start();
      else robot?.stop();
      return;
    }

    case "skill": {
      robot?.setSkill(data.value);
      return;
    }

    case "mood": {
      robot?.setMood(data.value);
      return;
    }

    case "dispose": {
      robot?.dispose();
      robot = null;
      host = null;
      return;
    }
  }
};
