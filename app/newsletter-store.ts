import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";

let database:DatabaseSync|undefined;
function getDatabase(){
 if(!database){
  const path=process.env.NEWSLETTER_DB_PATH||join(process.cwd(),".data","newsletter.sqlite");
  mkdirSync(dirname(path),{recursive:true});
  const db=new DatabaseSync(path);
  db.exec("PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS subscribers (email TEXT PRIMARY KEY, first_name TEXT NOT NULL, subscribed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP)");
  database=db;
 }
 return database;
}
export function subscribeToNewsletter(firstName:string,email:string){
 getDatabase().prepare("INSERT INTO subscribers (email, first_name) VALUES (?, ?) ON CONFLICT(email) DO NOTHING").run(email,firstName);
}
