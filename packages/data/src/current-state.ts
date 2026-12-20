// The state the app starts in. Change a value here and the app and Storybook reload.
// The address bar can override both, e.g. #/library/scripts?data=empty&ceiling=5

/** 'scripts' shows the library with its 13 scripts. 'empty' shows a tenant with no scripts yet. */
export const dataState: 'scripts' | 'empty' = 'scripts'

/**
 * The highest risk level the signed-in user may run, 0 to 5.
 * Scripts above it show a disabled Run button with a tooltip.
 */
export const runCeiling: number = 2
