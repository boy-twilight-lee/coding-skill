# Naming Examples

## Mandatory Rules

1. Give every component a concise, business-qualified root class and keep its owned selectors beneath that root. Teleported content may use a separate concise, business-qualified root because it is rendered outside the component tree.
2. Follow the project's single-hyphen BEM-like convention in the form `block-element-modifier`, using one hyphen as the separator, never `__` or `--` in project-owned names. Keep enough qualified meaning to identify the owner, element, or state, and use selector ownership to express hierarchy rather than repeating every ancestor in the name. Library-owned selectors retain their library naming.
3. Describe a component, element, state, or business meaning in every class. Avoid ambiguous names and arbitrary suffix chains.
4. Control class length by removing redundant ownership words, duplicated business terms, visual descriptions, and unnecessary suffixes. Do not repeat every DOM ancestor in the name, but retain a full word when shortening it would make the meaning less clear. Shorter spelling is not a goal by itself.
5. Prefer established business or technical short forms that readers recognize without reconstructing the original word, such as `message` -> `msg`, `description` -> `desc`, and `human resources` -> `hr`. A shorter word, verb, or root is also valid when it preserves the business meaning and element's role, such as `recruitment` -> `recruit`; do not turn a state or result name into an action if that changes its meaning. These are examples of the decision, not an exhaustive dictionary or a requirement to shorten every noun. Follow existing readable project terminology consistently. A glossary may record an established meaning, but does not make an arbitrary truncation readable. When no clear shorter form exists, keep the full word instead of mechanically cutting letters.

## Scenario 1: Name a Component Root, Elements, and States

Situation: a candidate card has a header, title, action, selected state, and disabled state.

**Positive example:**

Use a meaningful business root and complete single-hyphen BEM names:

```less
.candidate-card {
  .candidate-card-header {
    .candidate-card-title {
      color: #303133;
    }
  }
  .candidate-card-action {
    cursor: pointer;
  }
  &.candidate-card-selected {
    border-color: #409eff;
  }
  &.candidate-card-disabled {
    cursor: not-allowed;
    .candidate-card-action {
      pointer-events: none;
    }
  }
}
```

For the table header named in the negative example below, use a business-qualified class without a visual suffix:

```less
.candidate-table {
  .candidate-table-header {
    color: #f56c6c;
  }
}
```

**Negative example:**

Avoid generic roots, double-underscore/double-hyphen BEM, visual-only names, and arbitrary suffix chains:

```less
.card {
}
.candidate-card__header {
}
.candidate-card--selected {
}
.table-box-header-red {
}
```

The class should still describe the business role when color, position, or implementation changes.

## Scenario 2: Use Meaningful Short Forms without Obscuring Words

Situation: a human-resources recruitment feature contains a candidate-evaluation panel. The names must distinguish the business owner and its elements without repeating every ancestor or truncating every word.

**Positive example:**

In this panel, keep `candidate`, `evaluation`, and `header` readable. Use the familiar `desc` short form for description:

```vue
<div class="candidate-evaluation">
  <div class="candidate-evaluation-header">
    <span class="candidate-evaluation-title">Candidate evaluation</span>
    <span class="candidate-evaluation-desc">Evaluation summary</span>
  </div>
</div>
```

```less
.candidate-evaluation {
  .candidate-evaluation-header {
    display: flex;
    .candidate-evaluation-title {
      color: #303133;
    }
    .candidate-evaluation-desc {
      color: #606266;
    }
  }
}
```

Choose readable forms according to their meaning, not a target character count:

| Term | Readable class segment | Naming decision |
| --- | --- | --- |
| message | `msg` | A conventional technical abbreviation with a stable meaning. |
| description | `desc` | A familiar short form that preserves the meaning. |
| human resources | `hr` | A widely understood business abbreviation. |
| recruitment | `recruit` | A recognizable verb/root preserves the recruitment meaning; `rec` is unclear here. |
| candidate | `candidate` | In this panel, `cand` is an unclear truncation; keep the full word. |
| evaluation | `evaluation` | In this panel, `eval` obscures the business meaning; keep the full word. |
| header | `header` | The structural word is already clear; changing it to `head` adds no useful clarity. |

The table illustrates recognizable abbreviations, meaningful shorter words, and cases where full words are clearer; it is not a whitelist or a universal replacement table. If HR and recruitment are needed to distinguish this owner, use `hr-recruit-candidate-evaluation` and the same readable element names. Otherwise omit those unnecessary qualifiers. Full words are valid; not every business term needs an abbreviation.

**Negative example:**

Do not encode every ancestor, implementation detail, and visual role into one name:

```vue
<div class="human-resources-recruitment-candidate-evaluation-management-panel-container">
  <div class="human-resources-recruitment-candidate-evaluation-management-panel-container-header-wrapper">
    <span class="human-resources-recruitment-candidate-evaluation-management-panel-container-header-wrapper-title-text">
      Candidate evaluation
    </span>
    <span class="human-resources-recruitment-candidate-evaluation-management-panel-container-header-wrapper-description-text">
      Evaluation summary
    </span>
  </div>
</div>
```

Do not shorten the same structure into arbitrary single letters or an undecipherable concatenated acronym:

```less
.h-r-c-e-m-p-c {
  .h-r-c-e-m-p-c-h-w {
  }
}
.hrcempc {
  .hrcempchw {
  }
}
```

Do not replace readable words with `cand`, `eval`, or `head` merely to make the same class names shorter. `desc` is meaningful, but it does not make the other truncations acceptable:

```vue
<div class="cand-eval">
  <div class="cand-eval-head">
    <span class="cand-eval-title">Candidate evaluation</span>
    <span class="cand-eval-desc">Evaluation summary</span>
  </div>
</div>
```

## Scenario 3: Name a Teleported Root

Situation: a filter panel renders a popper outside the component root.

**Positive example:**

Two top-level roots are valid because they belong to separate rendered trees:

```less
.candidate-filter {
}
.candidate-filter-popper {
  .candidate-filter-popper-option {
  }
}
```

The teleported root must remain fully qualified. A generic `.popper`, `.option`, or `.dropdown-item` selector would leak into unrelated content.

**Negative example:**

Do not rename that same teleported tree with generic global selectors:

```less
.popper {
  .option {
  }
}
```

## Review Checklist

- Every top-level component selector names a business root or justified teleported root.
- Project-owned classes use complete single-hyphen BEM names.
- Names describe meaning rather than color, position, or incidental markup.
- Short forms have an established, recognizable meaning, or use a shorter word/verb/root that preserves the business role; examples such as `msg`, `desc`, `hr`, and `recruit` are not a closed dictionary.
- Full words remain when shortening would obscure or change the meaning; nouns are not mechanically converted into actions, and clear structural words are not truncated merely to save characters.
- Class length is controlled by removing redundant segments, not by truncating every word; readable terms remain consistent without opaque letter strings or repeated ancestor chains.
