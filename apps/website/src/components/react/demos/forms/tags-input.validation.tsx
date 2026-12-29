import { Field, FieldError, FieldLabel, TagsInput } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Field name="emails">
			<FieldLabel>Invite people</FieldLabel>
			<TagsInput
				placeholder="name@example.com"
				validate={(tag) =>
					/^\S+@\S+\.\S+$/.test(tag)
						? undefined
						: `${tag} is not an email address`
				}
			/>
			<FieldError />
		</Field>
	);
}
