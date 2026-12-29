import {
	Button,
	Field,
	FieldError,
	FieldLabel,
	Input,
	Stack,
} from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Stack
			gap={3}
			render={<form onSubmit={(event) => event.preventDefault()} />}
		>
			<Field name="email">
				<FieldLabel>Work email</FieldLabel>
				<Input type="email" required />
				<FieldError match="valueMissing">Enter your email.</FieldError>
				<FieldError match="typeMismatch">
					Enter a full address, such as name@example.com.
				</FieldError>
			</Field>
			<Button type="submit">Send invite</Button>
		</Stack>
	);
}
