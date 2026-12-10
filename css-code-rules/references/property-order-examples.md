# Property Order Examples

## Mandatory Rules

1. Group declarations by the aspect of element presentation they control. Every category stays contiguous: positioning and transforms; interaction; dimensions, clipping, and replaced-content fitting; margin/padding; visual appearance; typography; transition/animation; display/layout. Do not interleave unrelated categories or sort alphabetically. This order follows the supplied map-editor-back example.
2. Keep position offsets and transform together. Keep height and its constraints before width and its constraints. Keep background/borders/radius/shadow together, text properties together, transition/animation together, and display plus its flex/grid/alignment/gap properties together at the end.
3. Omit unused categories and ineffective or reset/default duplicates. The sequence is not a required property set. Do not add section comments between declaration categories; adjacency expresses the grouping.
4. Mixin definitions and calls must follow all ordinary CSS declarations and precede nested DOM/state/pseudo selectors. Keep local non-emitting definitions in the common DOM ancestor scope and before calls in the same scope. Apply the property-group order to ordinary declarations; do not interleave mixin calls with them by emitted property group. Preserve the DOM hierarchy and intended cascade when moving calls.
5. Preserve effective shorthand/longhand precedence and deliberate compatibility fallbacks when organizing declarations; do not change behavior merely to sort. If active Stylelint requires a different property order, follow the executable configuration and report the scoped conflict; mixin definitions and calls still follow ordinary CSS declarations.

## Property Groups

| Order | Group | Illustrative properties |
| --- | --- | --- |
| 1 | Positioning, stacking, and transforms | position; left/right/top/bottom/inset; z-index; transform; transform-origin |
| 2 | Interaction | cursor; pointer-events; user-select; touch-action; resize |
| 3 | Dimensions, clipping, and fitting | height and its min/max constraints before width and its min/max constraints; aspect-ratio; box-sizing; overflow; object-fit; object-position |
| 4 | Outer and inner spacing | margin and its sides/logical forms; padding and its sides/logical forms |
| 5 | Visual appearance | background family; border family; border-radius; box-shadow; opacity; filter |
| 6 | Typography | font and font-* properties; line-height; color; text-align; text-overflow; white-space; letter/word spacing |
| 7 | Motion | transition family; animation family |
| 8 | Layout | display; flex family; grid family; align/justify family; gap family |
| After ordinary declarations | Mixin definitions and calls | Keep local definitions in the common DOM owner and before calls in the same scope; calls follow the consumer's ordinary declarations. |
| After mixins | Nested selectors | DOM children, owner-local pseudo-elements/pseudo-classes and state branches |

The groups demonstrate relative order. A property's concrete role and cascade matter; examples assume the included values have a real purpose relative to the target's baseline. Native CSS implementation details remain the agent's project-specific decision. All fenced style examples here use Less.

## Scenario 1: The supplied back button

Retain the supplied order. Assume the button needs its padding, background, and border reset; actual code must still omit values already supplied by matched global rules.

**Positive example:**

```less
.map-editor-back {
  position: absolute;
  left: 32px;
  top: 50%;
  transform: translateY(-50%);
  cursor: pointer;
  height: 32px;
  width: 32px;
  padding: 0;
  background: transparent;
  border: 0;
  transition: 0.3s;
  display: flex;
  align-items: center;
  justify-content: center;
}
```

## Scenario 2: Button with interaction states

Group each owner and state branch independently: transform precedes background on hover; cursor precedes opacity in the disabled branch.

**Positive example:**

```less
.map-btn {
  cursor: pointer;
  height: 36px;
  padding: 0 16px;
  background: #409eff;
  border: 0;
  border-radius: 6px;
  font-size: 16px;
  font-weight: 600;
  color: #fff;
  transition: background-color 160ms ease, transform 160ms ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  &:hover {
    transform: translateY(-1px);
    background: #337ecc;
  }
  &.map-btn-disabled {
    cursor: not-allowed;
    opacity: 0.5;
  }
}
```

## Scenario 3: Single-line text truncation

Overflow belongs with sizing and clipping; text-overflow and white-space stay with typography.

**Positive example:**

```less
.candidate-name {
  width: 180px;
  overflow: hidden;
  font-size: 16px;
  line-height: 24px;
  color: #606266;
  text-overflow: ellipsis;
  white-space: nowrap;
}
```

## Scenario 4: Image fitting

For a replaced element such as img, group dimensions with object fitting before radius.

**Positive example:**

```less
.candidate-img {
  height: 96px;
  width: 144px;
  object-fit: cover;
  object-position: 50% 30%;
  border-radius: 8px;
}
```

## Scenario 5: Mixin definition and call placement

Assume header and body are direct DOM children of cx-container. Define the common mixin after the owner's ordinary CSS declarations and before nested selectors. Place calls after each consumer's ordinary CSS declarations, regardless of the emitted property group, without skipping parents.

**Positive example:**

```less
.cx-container {
  position: relative;
  padding: 16px;
  border: 1px solid #dcdfe6;
  .center() {
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .cx-container-header {
    height: 40px;
    background: #f5f7fa;
    .center();
  }
  .cx-container-body {
    height: 160px;
    .center();
  }
}
```

## Scenario 6: Do Not Interleave Presentation Categories

**Negative example:**

```less
.map-editor-back {
  display: flex;
  position: absolute;
  background: transparent;
  align-items: center;
  left: 32px;
  height: 32px;
  transition: 0.3s;
  top: 50%;
  width: 32px;
  justify-content: center;
  transform: translateY(-50%);
  border: 0;
  cursor: pointer;
  padding: 0;
}
```

The same properties as Scenario 1 are interleaved across categories. Reorder them as in Scenario 1 without changing their values.

## Scenario 7: Keep Mixin Calls after Ordinary Declarations

Reuse the `.center()` definition and DOM from Scenario 5. These fragments replace only its header branch.

**Positive example:**

```less
.cx-container-header {
  height: 40px;
  background: #f5f7fa;
  .center();
}
```

**Negative example:**

```less
.cx-container-header {
  height: 40px;
  .center();
  background: #f5f7fa;
}
```

The mixin's emitted layout properties do not authorize interleaving calls with ordinary declarations.

## Scenario 8: Preserve Shorthand Precedence

The button requires 12px padding on three sides and 24px on the left. Both declarations belong to the same spacing group; do not alphabetize them.

**Positive example:**

```less
.map-btn {
  padding: 12px;
  padding-left: 24px;
}
```

**Negative example:**

```less
.map-btn {
  padding-left: 24px;
  padding: 12px;
}
```

The negative version overwrites the required left padding. Active Stylelint conflicts must be reported instead of silently changing the layout.

## Review Checklist

- Every presentation group is contiguous, with transform in positioning and motion before display/layout.
- Height precedes width; no unused category or reset/default duplicate is added.
- Mixin definitions and calls follow ordinary CSS declarations and precede nested selectors; DOM hierarchy and owner-local pseudo/state branches are preserved.
- Grouping introduces no routine comments.
- Cascade, shorthand precedence, and compatibility behavior remain intact.
