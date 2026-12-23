// Starts by itself. Does nothing on a server.
import { start } from './manual.js'

export { start, toast } from './manual.js'

if (typeof document !== 'undefined') start()
