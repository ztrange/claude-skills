#!/bin/sh
# UserPromptSubmit hook: name the session after its auto-generated title until the user names it.
# The name slot above the prompt shows only a custom title (/rename). A hook's sessionTitle writes
# the same custom-title record, so a title this hook set is recognised by matching one of the
# transcript's ai-title values; anything else is a user's /rename and is never overwritten.
# The ai-title lands after the first prompt, so the name appears from the second prompt on.
tp=$(jq -r '.transcript_path // empty')
[ -f "$tp" ] || exit 0
grep -E '"type":"(ai|custom)-title"' "$tp" | jq -rs '
  ([.[] | select(.type == "ai-title") | .aiTitle | select(. != null and . != "")]) as $ai
  | ([.[] | select(.type == "custom-title") | .customTitle] | last) as $cur
  | ($ai | last) as $new
  | if $new == null or $cur == $new then empty
    elif $cur == null or $cur == "" or ($ai | index($cur)) != null
    then {hookSpecificOutput: {hookEventName: "UserPromptSubmit", sessionTitle: $new}}
    else empty end'
