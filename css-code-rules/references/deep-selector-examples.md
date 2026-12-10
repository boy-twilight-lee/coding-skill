# Deep Selector Examples

Owns Core Rule 5.

The examples demonstrate preprocessor nesting. For native CSS, choose the implementation according to the actual project configuration and browser support; no native-CSS fallback template is prescribed.

## Mandatory Rules

1. In Vue scoped styles using Less/Sass/SCSS, every deep selector must name its target directly through `&:deep(...)`; never call `:deep` without a selector argument. When multiple deep rules belong to the same library-owned subtree, put `&:deep(...)` on the nearest suitable shared parent and nest its descendants beneath it. Do not repeat `:deep` on those descendants. This applies equally to descendant and combinator selectors, pseudo-classes, and pseudo-elements: nest each one under the selector it belongs to inside the shared deep block. Multiple sibling `&:deep(...)` blocks are allowed only when the targets have no suitable shared library-owned parent below the component root, so their only common parent is the component root itself. Under these nesting-capable conditions, do not flatten the business root plus `:deep()` or scatter comma-separated deep rules.

## Scenario 1: Consolidate Deep Library Selectors

Shared context: in the verified library version, the relevant input tree is `.el-input > .el-input__wrapper > .el-input__inner`, below the business root `.profile-form`. The inner input is not a direct child of `.el-input`. All variants below target that same tree; unrelated library branches are omitted.

**Positive example:**

Put `:deep` on the nearest useful shared library root, then nest all descendants, pseudo-classes, and pseudo-elements beneath their owners:

```less
.profile-form {
  &:deep(.el-input) {
    .el-input__wrapper {
      padding: 0 12px;
      &:hover {
        box-shadow: 0 0 0 1px #409eff inset;
      }
      .el-input__inner {
        height: 36px;
      }
    }
  }
}
```

Sibling deep blocks are valid when no suitable shared library-owned ancestor exists below the component root:

```less
.profile-form {
  &:deep(.el-input__wrapper) {
    box-shadow: none;
  }
  &:deep(.el-select__wrapper) {
    min-height: 36px;
  }
}
```

**Negative example:**

Do not use an empty deep wrapper:

```less
.profile-form {
  &:deep() {
    .el-input__wrapper {
    }
  }
}
```

Do not repeat `:deep` for descendants that share the same library root:

```less
.profile-form {
  &:deep(.el-input__wrapper) {
    padding: 0 12px;
    &:hover {
      box-shadow: 0 0 0 1px #409eff inset;
    }
  }
  &:deep(.el-input__inner) {
    height: 36px;
  }
}
```

Do not flatten or combine deep selectors outside the business root:

```less
.profile-form:deep(.el-input__wrapper),
.profile-form:deep(.el-input__inner) {
}
```

The decision is based on the library DOM tree, not on whether the selectors appear next to each other in the stylesheet.

## Review Checklist

- Deep rules target named selectors and share the nearest useful library ancestor.
