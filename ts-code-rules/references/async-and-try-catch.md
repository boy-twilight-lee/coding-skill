# Async and Try/Catch

Owns Core Rule 8.

## Mandatory Rules

1. Prefer `await` for ordinary asynchronous flow. Trace who observes the result and who must handle failure. A possible rejection, a synchronous throw, or the presence of `await` alone does not require a local `catch`. Apply the same decision to `return await`, conditions, and top-level `await`. A success type alone cannot guarantee that an operation always succeeds.
2. When the caller owns failure handling, let the original error propagate. Remove `catch (error) { throw error }` and equivalent pass-through handlers, including `.catch(error => Promise.reject(error))`. Preserve the original rejection reason, return type, and synchronous versus asynchronous error behavior. Do not silence `no-useless-catch`, invent logging, or wrap the same message in a new error to justify a catch.
3. Keep a local `catch` for a real responsibility such as reporting a failure once, recovering, translating an error under an existing contract, or rolling back before rethrowing. Preserve cancellation semantics. Related awaits may share one handler. If no caller observes a callback's promise, ensure its failures reach the intended handler. An empty catch requires a verified reason to ignore the failure and an adjacent explanation.
4. Use `try/finally` for work required on both success and failure. Remove only the redundant `catch` when `finally` is present. Keep `return await` inside `try` when cleanup must wait for the result to settle. Avoid returning or throwing from `finally` in a way that masks the original outcome.
5. Under this skill's caught-error contract, read `error.message` directly without type guards or fallback messages. Report any actual compiler or upstream contract conflict. JavaScript itself makes no such guarantee.

## Scenario 1: Keep Try/Catch with Meaningful Failure Handling

The examples use existing bindings, types, and request functions. Requests may fail unless stated otherwise. In this page action, the page owns error feedback through `Message`. No other layer reports the same failure.

**Positive example:**

```ts
try {
  const candidate = await getCandidate(candidateId)
  detail.value = candidate
} catch (error) {
  Message.error(error.message)
}
```

**Negative example:**

Removing the handler drops the page's feedback. Replacing the sequence with an unobserved promise chain also loses the failure path.

```ts
const candidate = await getCandidate(candidateId)
detail.value = candidate
```

```ts
getCandidate(candidateId).then((candidate) => {
  detail.value = candidate
})
```

## Scenario 2: Share a Catch across Related Awaits

The page must report failure of either request. Both versions use the profile to fetch permissions.

**Positive example:**

```ts
try {
  const profile = await fetchCandidateProfile(candidateId)
  const permissions = await fetchCandidatePermissions(profile.roleId)
} catch (error) {
  Message.error(error.message)
}
```

**Negative example:**

The second request falls outside the page's handler.

```ts
let profile: CandidateProfile
try {
  profile = await fetchCandidateProfile(candidateId)
} catch (error) {
  Message.error(error.message)
  return
}
const permissions = await fetchCandidatePermissions(profile.roleId)
```

## Scenario 3: Propagate Upload Errors to the Caller

The API reads a signature and validates the upload result. The caller awaits `uploadFile` and handles failure or cancellation. The helpers below omit unrelated request fields. `sendFile` returns the decoded upload response.

**Positive example:**

```ts
const getUploadSign = async (params: UploadSignParams) => {
  const { data } = await requestSign(params)
  return data
}

const uploadFile = async (file: File) => {
  const sign = await getUploadSign(buildSignParams(file))
  const response = await sendFile(file, sign)
  if (response.result !== true) {
    throw new Error(response.msg || '上传失败，请重新上传')
  }
  return response
}
```

A failed signature request stops the upload. A rejected transfer reaches the caller unchanged. A fulfilled response indicating failure still needs the explicit business check.

**Negative example:**

This wrapper adds no behavior. An empty catch or a fallback success value would instead swallow the error.

```ts
const getUploadSign = async (params: UploadSignParams) => {
  try {
    const { data } = await requestSign(params)
    return data
  } catch (error) {
    throw error
  }
}
```

## Scenario 4: Read the Guaranteed Message Directly

**Positive example:**

```ts
try {
  await saveCandidate(payload)
} catch (error) {
  Message.error(error.message)
}
```

**Negative example:**

```ts
try {
  await saveCandidate(payload)
} catch (error) {
  Message.error(error instanceof Error ? error.message : '保存失败')
}
```

## Scenario 5: Omit Try/Catch for a Verified Non-Throwing Operation

The cache reader always fulfills, including on cache misses. The assignment also requires no error handling.

**Positive example:**

```ts
const candidate = await readCachedCandidate(candidateId)
detail.value = candidate
```

**Negative example:**

```ts
try {
  const candidate = await readCachedCandidate(candidateId)
  detail.value = candidate
} catch (error) {
  Message.error(error.message)
}
```

## Scenario 6: Catch Inside the Asynchronous Callback

`onCandidateSelected` registers a listener without awaiting its promise. The page owns the error feedback. A catch around registration cannot catch a later rejection from the listener.

**Positive example:**

```ts
onCandidateSelected(async (candidateId) => {
  try {
    detail.value = await getCandidate(candidateId)
  } catch (error) {
    Message.error(error.message)
  }
})
```

**Negative example:**

```ts
try {
  onCandidateSelected(async (candidateId) => {
    detail.value = await getCandidate(candidateId)
  })
} catch (error) {
  Message.error(error.message)
}
```

## Scenario 7: Wait for Completion before Cleanup

A task owns a unique ID. Its cancellation entry must stay available until the task finishes or fails. The caller handles rejection.

**Positive example:**

```ts
try {
  return await runTask()
} finally {
  tasks.delete(id)
}
```

**Negative example:**

Remove the catch that only rethrows. Keep the `finally` block.

```ts
try {
  return await runTask()
} catch (error) {
  throw error
} finally {
  tasks.delete(id)
}
```

Returning a pending promise directly runs `finally` before the task settles. The user may lose the ability to cancel a running task.

```ts
try {
  return runTask()
} finally {
  tasks.delete(id)
}
```

## Scenario 8: Roll Back before Rethrowing

The listener must remain active after a successful start. On failure, this layer must unsubscribe and pass the original error to the caller. Assume `unsubscribe` cannot throw.

**Positive example:**

```ts
const unsubscribe = subscribe(handler)
try {
  await startSession()
  return unsubscribe
} catch (error) {
  unsubscribe()
  throw error
}
```

**Negative example:**

Removing the catch leaks the listener on failure. Moving `unsubscribe()` to `finally` would also break the successful session.

```ts
const unsubscribe = subscribe(handler)
await startSession()
return unsubscribe
```

## Scenario 9: Reject the Outer Promise from a Later Callback

`readMetadata` invokes its callback asynchronously. `parseMetadata` may throw synchronously. The Promise executor has already returned when the callback runs.

**Positive example:**

```ts
const loadMetadata = () => new Promise<Metadata>((resolve, reject) => {
  readMetadata((raw) => {
    try {
      resolve(parseMetadata(raw))
    } catch (error) {
      reject(error)
    }
  })
})
```

**Negative example:**

Throwing from this callback leaves the outer promise pending. The call to `reject(error)` above is necessary to deliver the failure to the waiting caller.

```ts
const loadMetadata = () => new Promise<Metadata>((resolve) => {
  readMetadata((raw) => {
    resolve(parseMetadata(raw))
  })
})
```

## Review Checklist

- Identify who observes each rejection and who owns feedback or recovery. Check callbacks whose return values are ignored.
- Remove catches that only propagate the original error and any obsolete `no-useless-catch` suppression. Preserve the success result and the original failure contract.
- Keep business checks, cancellation handling, failure-only rollback, and callback rejection that settles a waiting promise.
- Check cleanup timing on success, failure, and cancellation. Preserve `return await` when cleanup must wait.
- Report a failure once. Do not silently swallow it. Verify and document any intentional exception to this rule.
- Read the guaranteed `error.message` directly and report actual typing or contract conflicts.
