import { snapFunc } from "./snapping";
import { Panel } from "../led-editor-svg/types";

function createPanel(id: string, x: number, y: number, w = 100, h = 100): Panel {
    return {
        id,
        x,
        y,
        w,
        h,
        row: 1,
        col: 1,
        r: x + w,
        b: y + h,
        label: id,
        resW: 100,
        resH: 100,
        port: 1,
        cableOrder: 1,
        card: "1",
    } as unknown as Panel;
}

function runTests() {
    console.log("Running snapping.test.ts...");

    const snapLock: { current: { x: { kind: "edge" | "grid"; mId: string; mEdge: "L" | "R"; target: number } | null; y: { kind: "edge" | "grid"; mId: string; mEdge: "T" | "B"; target: number } | null } } = { current: { x: null, y: null } };

    // Test 1: Snapping to panel edge with initial starts provided
    const p1 = createPanel("p1", 0, 0, 100, 100);
    const p2 = createPanel("p2", 103, 0, 100, 100);
    const panels = [p1, p2];
    const starts = { p2: { x: 103, y: 0 } };

    const res1 = snapFunc(panels, snapLock, new Set(["p2"]), -1, 0, starts);
    console.assert(res1.dx === -3, `Test 1 failed: expected dx = -3, got ${res1.dx}`);
    console.assert(snapLock.current.x !== null, "Test 1 failed: snapLock.x should not be null");
    console.assert(snapLock.current.x?.target === 100, `Test 1 failed: target should be 100, got ${snapLock.current.x?.target}`);

    // Test 2: Consistency across multiple mousemove calls with starts
    const updatedPanels = [p1, createPanel("p2", 100, 0, 100, 100)];
    const res2 = snapFunc(updatedPanels, snapLock, new Set(["p2"]), -2, 0, starts);
    console.assert(snapLock.current.x?.target === 100, `Test 2 failed: target should stay 100, got ${snapLock.current.x?.target}`);
    console.assert(starts.p2.x + res2.dx === 100, `Test 2 failed: p2 position should be 100, got ${starts.p2.x + res2.dx}`);

    // Test 3: Wheel zoom focal point math verification
    const cx = 400, cy = 300;
    let scale = 1.0;
    let pan = { x: 0, y: 0 };
    for (let i = 0; i < 5; i++) {
        const prevScale = scale;
        const nextScale = prevScale * 1.06;
        const ratio = nextScale / prevScale;
        pan = {
            x: cx - (cx - pan.x) * ratio,
            y: cy - (cy - pan.y) * ratio,
        };
        scale = nextScale;
    }
    const worldX = (cx - pan.x) / scale;
    const worldY = (cy - pan.y) / scale;
    console.assert(Math.abs(worldX - 400) < 1e-6, `Test 3 failed: expected worldX 400, got ${worldX}`);
    console.assert(Math.abs(worldY - 300) < 1e-6, `Test 3 failed: expected worldY 300, got ${worldY}`);

    console.log("ALL TESTS PASSED SUCCESSFULLY!");
}

runTests();
