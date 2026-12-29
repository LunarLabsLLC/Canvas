import { expect } from "bun:test";
import { screen, waitFor } from "@testing-library/react";

export const gone = (role: string) =>
	waitFor(() => expect(screen.queryAllByRole(role).length).toBe(0));
