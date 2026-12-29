import { Settings } from "../../../website/src/components/themes/preview/Sample";
import { mount } from "./frame/render";

mount(() => {
	return (
		<div className="sample">
			<Settings />
		</div>
	);
});
