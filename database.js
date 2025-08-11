import * as SQLite from 'expo-sqlite';

const db = SQLite.openDatabaseSync('little_lemon.db');

export async function createTable() {
  return new Promise((resolve, reject) => {
    db.transaction(
      (tx) => {
        tx.executeSql(
          `CREATE TABLE IF NOT EXISTS menuitems (
            id INTEGER PRIMARY KEY NOT NULL,
            uuid TEXT,
            title TEXT,
            price TEXT,
            category TEXT
          );`
        );
      },
      (error) => reject(error),
      () => resolve()
    );
  });
}

export async function getMenuItems() {
  return new Promise((resolve, reject) => {
    db.transaction(
      (tx) => {
        tx.executeSql(
          'SELECT * FROM menuitems;',
          [],
          (_, { rows }) => resolve(rows._array),
          (_, error) => reject(error)
        );
      }
    );
  });
}

export function saveMenuItems(menuItems) {
  db.transaction((tx) => {
    menuItems.forEach((item) => {
      tx.executeSql(
        `INSERT OR REPLACE INTO menuitems (id, uuid, title, price, category) VALUES (?, ?, ?, ?, ?);`,
        [item.id, item.uuid || '', item.title, item.price, item.category]
      );
    });
  });
}

export async function filterByQueryAndCategories(query, activeCategories) {
  return new Promise((resolve, reject) => {
    db.transaction((tx) => {
      const queryString = `%${query.toLowerCase()}%`;

      // Handle empty categories (no filter) by ignoring the category filter
      let sql = 'SELECT * FROM menuitems WHERE LOWER(title) LIKE ?';
      let params = [queryString];

      if (activeCategories.length > 0) {
        const placeholders = activeCategories.map(() => '?').join(',');
        sql += ` AND category IN (${placeholders})`;
        params = [queryString, ...activeCategories];
      }

      tx.executeSql(
        sql,
        params,
        (_, { rows }) => resolve(rows._array),
        (_, error) => reject(error)
      );
    });
  });
}
