import { DatabaseSync } from 'node:sqlite';
export class D1 {
  constructor() { this.db=new DatabaseSync(':memory:'); }
  prepare(sql) {
    const db=this.db;
    const wrap=(args=[])=>({bind:(...values)=>wrap(values),
      first:async()=>db.prepare(sql).get(...args)||null,
      all:async()=>({results:db.prepare(sql).all(...args)}),
      run:async()=>({meta:{changes:Number(db.prepare(sql).run(...args).changes)}}),
      execute:()=>({meta:{changes:Number(db.prepare(sql).run(...args).changes)}})});
    return wrap();
  }
  async batch(statements) {
    this.db.exec('BEGIN');
    try {const result=statements.map(s=>s.execute());this.db.exec('COMMIT');return result;}
    catch(error) {this.db.exec('ROLLBACK');throw error;}
  }
}
