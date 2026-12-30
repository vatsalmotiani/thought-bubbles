// True when the browser can draw the 3D scenes (WebGL 2). Call in the browser only.
export function hasWebGL() {
  try {
    const canvas = document.createElement("canvas");
    return !!(window.WebGL2RenderingContext && canvas.getContext("webgl2"));
  } catch {
    return false;
  }
}
