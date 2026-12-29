import { renderToString } from "react-dom/server";
import { Everything } from "./everything";

if (typeof document !== "undefined") throw new Error("A DOM is present");

console.log(renderToString(<Everything />));
