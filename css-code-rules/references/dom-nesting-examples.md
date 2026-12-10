# DOM Nesting and Mixin Examples

Owns Core Rule 4.

## Mandatory Rules

1. In Less/Sass/SCSS, follow meaningful ownership in the rendered DOM and preserve child-branch order. You may omit an intermediate parent class from selector nesting when it is only a structural wrapper, has no own style declarations, and is not needed for matching scope, states, or selector relationships. Verify that omission preserves matched elements, effective cascade precedence, and rendered results across the required states. Removing a normal class lowers numeric specificity; it is acceptable only when that reduction does not change which declarations win. An empty declaration block alone does not prove that a parent is unnecessary. Keep descendants under the nearest retained meaningful ancestor and component root rather than flattening them at the stylesheet root. Only actual stylesheet roots, intentional global rules, and separately rendered Teleport roots are top-level. Retain concise complete class names instead of generating opaque names by concatenation. Use `& >` only when a stable direct-child boundary is needed to prevent unintended descendant matches; never turn an indirect descendant into a direct-child selector merely because an intermediate selector was omitted. Never start a nested selector with a bare `>`.

2. When component-local declarations are genuinely reused, define a focused non-emitting mixin in the nearest retained common DOM ancestor selector scope, after all ordinary CSS declarations and before nested selectors. Invoke it inside each consumer's retained nested path, after that consumer's ordinary CSS declarations and before nested selectors. Keep definitions before calls in the same scope. If the owner has no ordinary declarations, its mixin definitions may begin the scope. Reuse alone does not justify skipping meaningful parents or moving consumers outside their owner; omission of an empty structural parent must satisfy Rule 1. Existing application-wide utilities keep their established global ownership.

3. Declare the owning element once, then place its pseudo-elements and pseudo-classes inside that block using `&`, such as `&::after` and `&:hover`. Group shared conditions into a branch such as `&:not(.a):not(.b)` and nest its interaction state as `&:hover` inside it. Do not repeat the owning class with flattened pseudo chains under its parent. Follow the exact supplied wrong/right example in Scenario 3. Business state classes are chained to their owner, and state-dependent descendants retain meaningful DOM parents and state boundaries under Rule 1.

## Scenario 1: Follow the Actual DOM Hierarchy and Order

Situation: the title is inside the header, the summary is inside the body, and the header precedes the body in the rendered DOM.

```vue
<div class="cx-container">
  <div class="cx-container-header">
    <span class="cx-container-title">标题</span>
  </div>
  <div class="cx-container-body">
    <span class="cx-container-summary">摘要</span>
  </div>
</div>
```

**Positive example:**

Retaining the complete parent chain is valid; list child branches in DOM order:

```less
.cx-container {
  .cx-container-header {
    .cx-container-title {
      color: #303133;
    }
  }
  .cx-container-body {
    .cx-container-summary {
      color: #606266;
    }
  }
}
```

**Negative example:**

Do not move an owned descendant outside the component root:

```less
.cx-container-title {
  color: #303133;
}
```

**Positive example — omit empty structural parents:**

For the same DOM, assume header and body have no own styles or state role, the title and summary classes identify only these descendants, and the existing cascade has been checked to give the same results. Their empty selector wrappers may be omitted while retaining the component root and branch order:

```less
.cx-container {
  .cx-container-title {
    color: #303133;
  }
  .cx-container-summary {
    color: #606266;
  }
}
```

Omitting selector wrappers does not remove the DOM elements or their class attributes. Keep the parent selector if its removal would change matching or let a competing declaration win; do not infer safety merely from an empty parent block.

**Counterexample boundary — an empty parent still limits matching:**

In this variant, both header and body contain `.cx-container-title`, but only the header title should receive the following color:

```vue
<div class="cx-container">
  <div class="cx-container-header">
    <span class="cx-container-title">标题</span>
  </div>
  <div class="cx-container-body">
    <span class="cx-container-title">正文标题</span>
  </div>
</div>
```

**Positive example:**

The header has no own declarations but remains a necessary matching boundary:

```less
.cx-container {
  .cx-container-header {
    .cx-container-title {
      color: #303133;
    }
  }
}
```

**Negative example:**

Skipping it also styles the body title:

```less
.cx-container {
  .cx-container-title {
    color: #303133;
  }
}
```

## Scenario 2: Decide Whether a Direct-Child Selector Is Necessary

Situation: a menu applies separators only to its own items, while nested submenus contain the same `.menu-item` class.

**Positive example:**

The direct-child boundary prevents the parent menu from styling nested submenu items:

```less
.menu-list {
  & > .menu-item {
    border-bottom: 1px solid #dcdfe6;
  }
}
```

For an ordinary descendant with no collision risk, use normal nesting:

```less
.talent-card {
  .talent-card-title {
    color: #303133;
  }
}
```

**Negative example:**

Never start a nested selector with a bare combinator:

```less
.menu-list {
  > .menu-item {
  }
}
```

Do not add `& >` only because the current markup happens to be one level deep. Use it only when direct-child scope is a stable part of the component contract.

## Scenario 3: Nest Pseudo-elements, Pseudo-classes, and Conditions

Use the following supplied pattern. First declare the owning element, then nest pseudo-elements and pseudo-classes through `&`. Group shared conditions before nesting the interaction state. Empty bodies show the required structure.

**Negative example:**

```less
.cx-container {
  .cx-container-header {
    .cx-container-title::after {
    }
    .cx-container-title:hover {
    }
    .cx-container-title:not(.a):not(.b):hover {
    }
  }
}
```

**Positive example:**

```less
.cx-container {
  .cx-container-header {
    .cx-container-title {
      &::after {
      }
      &:hover {
      }
      &:not(.a):not(.b) {
        &:hover {
        }
      }
    }
  }
}
```

Do not repeat the owning class alongside each pseudo branch under its parent. Keep `&::after`, `&:hover`, and the conditional block inside `.cx-container-title`. Inside `&:not(.a):not(.b)`, nest `&:hover` rather than flattening all conditions and interaction into the parent branch.

Business states use a complete state class chained to their owner. Any affected descendant retains meaningful parents and the required state boundary; empty structural parents may be omitted only under Rule 1:

```less
.cx-container {
  &.cx-container-active {
    .cx-container-header {
      .cx-container-title {
        color: #409eff;
      }
    }
  }
}
```

## Scenario 4: Define Reusable Mixins at the Common DOM Ancestor

Situation: the title and summary in Scenario 1's first DOM share ellipsis styling. Their common DOM ancestor is `.cx-container`. In this variant, header owns flex layout and body owns padding, so neither parent is an empty structural selector.

**Positive example:**

Define the non-emitting mixin after the ancestor's ordinary CSS declarations and before its nested selectors. This ancestor has no ordinary declarations, so the definition begins its scope. Invoke it after each consumer's ordinary CSS declarations while preserving the DOM hierarchy and order:

```less
.cx-container {
  .text-ellipsis() {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .cx-container-header {
    display: flex;
    .cx-container-title {
      .text-ellipsis();
    }
  }
  .cx-container-body {
    padding: 16px;
    .cx-container-summary {
      .text-ellipsis();
    }
  }
}
```

**Negative example:**

Do not bypass these styled header/body parents merely to share declarations. This version keeps their declarations but detaches their child rules:

```less
.cx-container {
  .cx-container-header {
    display: flex;
  }
  .cx-container-body {
    padding: 16px;
  }
  .cx-container-title,
  .cx-container-summary {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
```

Prefer the nearest retained common DOM ancestor for component-local mixins. Empty structural parents may be omitted under Rule 1, but reuse alone does not permit bypassing meaningful ownership. Existing application-wide utilities remain in their established shared layer.

## Review Checklist

- Descendants retain meaningful DOM ownership and child order; empty structural parent selectors may be omitted only after checking matching, effective cascade precedence, and rendered results.
- A numerically lower specificity does not change the winning declarations; an empty parent block is not by itself evidence that omission is safe.
- Local mixin definitions and calls follow all ordinary CSS declarations and precede nested selectors, with definitions kept in the nearest retained common DOM ancestor and calls kept in the retained consumer paths.
- Direct-child combinators express a stable boundary and use `& >` in preprocessor nesting.
- Pseudo-elements and pseudo-classes use owner-local & branches; shared conditions contain nested interaction branches as in the supplied example.
- Business-state child changes retain meaningful parents and state boundaries; selector omission does not change the DOM or direct-child relationships.
