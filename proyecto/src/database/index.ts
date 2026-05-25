import { Database } from '@nozbe/watermelondb'
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite'

import schema from './schema'
import Task from './models/Task'

let adapter: any;
if (process.env.NODE_ENV === 'test') {
  const LokiJSAdapter = require('@nozbe/watermelondb/adapters/lokijs').default;
  adapter = new LokiJSAdapter({
    schema,
    useWebWorker: false,
    useIncrementalIndexedDB: false,
  });
} else {
  adapter = new SQLiteAdapter({
    schema,
    jsi: false,
    onSetUpError: error => {
      console.error(error)
    }
  });
}

export const database = new Database({
  adapter,
  modelClasses: [
    Task,
  ],
})
