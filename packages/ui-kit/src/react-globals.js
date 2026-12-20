// Pulse is compiled to read React and ReactDOM from `window` instead of importing
// them. This file puts the app's own copies there, so the kit and the app share
// one React. It must run before the kit, which is why vendor/cu-ui-kit.js imports it.
import React from 'react'
import ReactDOM from 'react-dom'
import { createRoot, hydrateRoot } from 'react-dom/client'

window.React = React
window.ReactDOM = { ...ReactDOM, createRoot, hydrateRoot }
