import {
	Field,
	FieldDescription,
	FieldLabel,
	FileUpload,
} from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Field name="attachments">
			<FieldLabel>Attachments</FieldLabel>
			<FileUpload accept="image/*,.pdf" maxFiles={3} maxSize={5_000_000} />
			<FieldDescription>
				Up to three images or PDFs, 5 MB each.
			</FieldDescription>
		</Field>
	);
}
