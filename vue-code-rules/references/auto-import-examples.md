# Auto-Import Examples

Owns Core Rule 6.

## Mandatory Rules

1. Before adding an explicit import from `vue` or `vue-router`, inspect `vite.config.*` and every referenced Vite plugin or shared configuration that controls automatic imports. When the exact API is covered by the active auto-import configuration, use it directly and do not add or retain a redundant explicit import in the changed code. When the API is not covered, the configuration is inactive for the target, or coverage cannot be verified, import it explicitly. Treat the Vite configuration as the source of truth; a dependency entry, generated declaration file, neighboring file, or global type alone does not prove that runtime auto-import is active.

## Shared Script Body

Both scenarios use this exact body inside `<script setup lang="ts">`. Only the active configuration and the import prelude change. The snippets below are alternatives for one component, not successive declarations.

```ts
const route = useRoute()
const keyword = ref('')
const normalizedKeyword = computed(() => keyword.value.trim())
```

## Scenario 1: Omit Imports Covered by Active Configuration

The examples show fragments of an active Vite plugin configuration; inspect the complete target/mode and any shared plugin factories before relying on coverage:

```ts
AutoImport({
  imports: ['vue', 'vue-router']
})
```

**Positive example:**

With these exact APIs covered by the active plugin, use them directly:

Use the shared script body without an import prelude.

**Negative example:**

For that same usage and verified coverage, these explicit imports are redundant:

```ts
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
```

## Scenario 2: Import Uncovered APIs

Coverage of ref does not establish coverage of computed or useRoute:

```ts
AutoImport({
  imports: [{ vue: ['ref'] }]
})
```

**Positive example:**

Prepend these imports to the shared script body:

```ts
import { computed } from 'vue'
import { useRoute } from 'vue-router'
```

**Negative example:**

The same usage without the uncovered APIs' imports is invalid:

Use the shared script body without an import prelude.

A generated declaration file can corroborate configuration, but cannot prove that the runtime plugin is active.

## Review Checklist

- Vite and referenced auto-import configuration are checked before adding Vue or Vue Router imports.
- Covered APIs have no redundant explicit imports; uncovered APIs are imported normally.
