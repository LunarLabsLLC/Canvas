import { Stack, Switch } from "@lunarlabs/canvas-ui";

export default function Demo() {
	return (
		<Stack gap={3}>
			<Switch>Comments</Switch>
			<Switch disabled>Public access</Switch>
			<Switch disabled defaultChecked>
				Two-factor sign-in
			</Switch>
		</Stack>
	);
}
