"use client";

import { animate } from "@lunarlabs/canvas-motion";
import { Button } from "@lunarlabs/canvas-ui/button";
import { Field, FieldError, FieldLabel } from "@lunarlabs/canvas-ui/field";
import { Input } from "@lunarlabs/canvas-ui/input";
import { PasswordInput } from "@lunarlabs/canvas-ui/password-input";
import { useRef, useState } from "react";
import { type FeedProps, Operations } from "../operations";
import { useTask } from "../task";

const headings = {
	email: "Sign in to Canvas",
	password: "Enter your password",
	reset: "Reset your password",
	sent: "Check your inbox",
	done: "Signed in",
};
type Step = keyof typeof headings;
type Actions = {
	onSignIn: (credentials: { email: string; password: string }) => Promise<void>;
	onReset: (email: string) => Promise<void>;
};
export default function SignIn({
	onSignIn,
	onReset,
	...feed
}: FeedProps & (Actions | { onSignIn?: never; onReset?: never })) {
	const [step, setStep] = useState<Step>("email");
	const [email, setEmail] = useState("");
	const [caps, setCaps] = useState(false);
	const logo = useRef<SVGSVGElement>(null);
	const form = useRef<HTMLFormElement>(null);
	const task = useTask();
	const password = step === "password";
	const finished = step === "sent" || step === "done";
	function move(next: Step) {
		const mark = logo.current;
		const before = mark?.getBoundingClientRect();
		for (const animation of mark?.getAnimations() ?? []) animation.cancel();
		setStep(next);
		setCaps(false);
		task.clear();
		requestAnimationFrame(() => {
			if (mark?.isConnected && before) {
				const after = mark.getBoundingClientRect();
				animate(
					mark,
					{
						transform: [
							`translate(${before.x - after.x}px, ${before.y - after.y}px) scale(${before.width / after.width})`,
							"none",
						],
					},
					{ spring: "smooth", duration: 420 },
				);
			}
			form.current
				?.querySelector<HTMLElement>("input:not([readonly]), button")
				?.focus({ preventScroll: true });
		});
	}
	const back = () => move(step === "reset" ? "password" : "email");
	return (
		<Operations
			{...feed}
			title={headings[step]}
			empty="No sign-in methods available."
			className="cb-auth"
			sample={!onSignIn && "Demo · Use test details only"}
			mark={
				<svg
					ref={logo}
					data-step={step}
					viewBox="0 0 100 100"
					aria-hidden="true"
				>
					<path
						fill="var(--cv-color-primary-500)"
						d="M2 66V42C2 17 17 2 42 2H69L98 31H50C29 31 21 47 2 66Z"
					/>
					<path
						fill="var(--cb-accent)"
						d="M2 77C19 60 30 46 35 43.5V68H66C81 68 91 63 98 56V58C98 83 83 98 58 98H23Z"
					/>
				</svg>
			}
		>
			<form
				data-density="comfortable"
				method="post"
				ref={form}
				onKeyDown={(event) => {
					if (event.key === "Escape" && step !== "email" && !task.pending)
						back();
				}}
				onSubmit={(event) => {
					event.preventDefault();
					if (task.pending) return;
					if (step === "email") return move("password");
					if (finished) return back();
					const fields = new FormData(event.currentTarget);
					task.run(
						async () => {
							if (password)
								await onSignIn?.({
									email,
									password: String(fields.get("password")),
								});
							else await onReset?.(email);
							move(password ? "done" : "sent");
						},
						password
							? `Signed in as ${email}.`
							: `If an account exists for ${email}, a reset link will arrive shortly.`,
					);
				}}
			>
				{!finished && (
					<Field name="email">
						<FieldLabel>Email address</FieldLabel>
						<Input
							autoComplete="username"
							type="email"
							required
							value={email}
							onValueChange={setEmail}
							readOnly={step !== "email"}
							placeholder="you@example.com"
						/>
						<FieldError />
					</Field>
				)}
				{password && (
					<Field name="password">
						<FieldLabel>Password</FieldLabel>
						<PasswordInput
							autoComplete="current-password"
							required
							onKeyUp={(event) => setCaps(event.getModifierState("CapsLock"))}
							readOnly={task.pending}
						/>
						{caps && <p role="status">Caps Lock is on</p>}
						<FieldError />
					</Field>
				)}
				{task.feedback}
				{!finished && (
					<Button type="submit" size="lg" loading={task.pending}>
						{password
							? "Sign in"
							: step === "reset"
								? "Send reset link"
								: "Continue"}
					</Button>
				)}
				{step !== "email" && (
					<div className="cb-actions">
						<Button variant="ghost" disabled={task.pending} onClick={back}>
							{finished ? "Back to sign in" : "Back"}
						</Button>
						{password && (
							<Button
								variant="ghost"
								disabled={task.pending}
								onClick={() => move("reset")}
							>
								Forgot password?
							</Button>
						)}
					</div>
				)}
			</form>
		</Operations>
	);
}
