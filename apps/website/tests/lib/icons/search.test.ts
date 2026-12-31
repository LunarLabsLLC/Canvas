import { expect, test } from "bun:test";
import type { IconName } from "@lunarlabs/canvas-icons";
import manifest from "@lunarlabs/canvas-icons/manifest.json";
import { search, suggestions } from "../../../src/lib/icons/search";

test("search ranks names and combines aliases, tags and categories", () => {
	expect(search("", "")).toHaveLength(manifest.length);
	expect(search("cloud", "")[0]).toBe("cloud");
	expect(search("notification", "")[0]).toBe("bell");
	expect(search("team", "")[0]).toBe("users");
	expect(search("ArRoW_left", "")[0]).toBe("arrow-left");
	expect(search("srch", "")).toContain("search");
	expect(search("serach", "")).toContain("search");
	expect(search("hearrt", "")).toContain("heart");
	expect(search("PULSE real", "charts")).toContain("activity");
	expect(search("PULSE real", "actions")).not.toContain("activity");
});

test("suggestions resolve to a result within the current category", () => {
	expect(search("magniferrr", "")).toEqual([]);
	expect(suggestions("magniferrr", "")).toContain("magnifier");
	for (const category of new Set(manifest.map((icon) => icon.category))) {
		for (const alias of suggestions("zzz", category)) {
			expect(search(alias, category).length).toBeGreaterThan(0);
		}
	}
});

test("the server panel set is found by its tag and by each sidebar label", () => {
	const icons = {
		Console: "server-console",
		Files: "folder",
		Installer: "installer",
		Database: "database",
		Backups: "cloud-upload",
		Network: "network-plug",
		Users: "users",
		Startup: "startup",
		Schedule: "clock",
		Settings: "settings",
		Activity: "activity-panel",
		Software: "gamepad",
	} satisfies Record<string, IconName>;
	expect(search("server-panel", "")).toEqual(
		expect.arrayContaining(Object.values(icons)),
	);
	for (const [label, icon] of Object.entries(icons))
		expect(search(label, ""), label).toContain(icon);
});

test("everyday hosting phrases find their icon", () => {
	const icons = {
		sandbox: "sandbox",
		organization: "organization",
		"snapshot restore": "backup-history",
		"extend time": "clock-add",
		"resource quota": "resource-quota",
		"detach volume": "eject",
		"open side panel": "panel-right-open",
	} satisfies Record<string, IconName>;
	for (const [query, icon] of Object.entries(icons))
		expect(search(query, ""), query).toContain(icon);
});
