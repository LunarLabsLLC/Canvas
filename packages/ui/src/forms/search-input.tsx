import * as Base from "@ui-sdk/react/input";
import { cx } from "../lib/props.js";
import type { InputProps } from "./input.js";

export interface SearchInputProps extends Omit<InputProps, "type"> {
	clearLabel?: string;
}

export function SearchInput({
	clearLabel = "Clear search",
	className,
	...props
}: SearchInputProps) {
	return (
		<Base.InputGroup className={cx("cv-affix", className)}>
			<span className="cv-glyph cv-glyph--search" aria-hidden="true" />
			<Base.Input type="search" className="cv-input" {...props} />
			<Base.InputClear
				aria-label={clearLabel}
				className="cv-button cv-button--ghost cv-button--icon"
			>
				<span className="cv-glyph cv-glyph--close" aria-hidden="true" />
			</Base.InputClear>
		</Base.InputGroup>
	);
}
