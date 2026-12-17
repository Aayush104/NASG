# News pagination page-size control — Design QA

**Source visual truth**

- Path: `C:\Users\Lenovo\AppData\Local\Temp\codex-clipboard-bef3cf0f-ddb3-40f8-b10e-7b8eea6278b5.png`
- Source pixels: 337 × 112.
- Target state: compact inline `25 per page` label with a muted downward chevron; no distributed spacing between the number and label.

**Implementation evidence**

- Rendered implementation: Codex In-app Browser, tab `1`, `http://localhost:5173/news` (browser screenshot captured in this turn; the runtime does not expose a filesystem screenshot path).
- Viewport: desktop web app; the footer control was compared in its default `10 per page` state.
- Interaction tested: changed the native page-size selector from 10 to 15 and back to 10. The rendered label and request state updated both times.
- Density normalization: source is a focused crop; comparison used the corresponding footer region rather than browser chrome or the full application frame.

**Findings**

- Earlier [P1] page-size content was distributed across the full footer slot.
  - Fix: changed `.news-page-size-control` to an inline, right-aligned flex control with a 4px label gap and 10px chevron offset.
  - Post-fix evidence: the rendered control reads as one compact unit: `10 per page` followed by its chevron.

**Required fidelity surfaces**

- Fonts and typography: 14px medium-weight inline label; the selected number and fixed `per page` copy sit on a single baseline without wrapping.
- Spacing and layout rhythm: compact inline grouping; no `space-between` distribution within the control; right-aligned in the pagination footer.
- Colors and visual tokens: primary text uses the existing dark text token; chevron uses the muted gray token matching the reference's low-emphasis icon.
- Image quality and asset fidelity: no image assets are required by the reference. The existing project icon component supplies the chevron.
- Copy and content: the fixed copy remains `per page`; only 10, 15, 20, or 25 changes.

**Open Questions**

- None.

**Implementation Checklist**

- [x] Default page size is 10.
- [x] Added 10, 15, 20, and 25 choices.
- [x] Kept `per page` fixed.
- [x] Verified dropdown selection updates the displayed number.
- [x] Removed distributed internal spacing.

**Follow-up Polish**

- None.

final result: passed
