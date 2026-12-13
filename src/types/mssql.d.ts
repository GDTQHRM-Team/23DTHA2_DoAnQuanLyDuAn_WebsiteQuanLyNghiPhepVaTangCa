declare module 'mssql' {
  namespace sql {
    type config = Record<string, any>;
    class ConnectionPool {
      constructor(config: config);
      connect(): Promise<ConnectionPool>;
      request(): Request;
      close(): Promise<void>;
    }
    class Transaction {
      constructor(pool: ConnectionPool);
      begin(): Promise<void>;
      commit(): Promise<void>;
      rollback(): Promise<void>;
    }
    class Request {
      constructor(executor?: ConnectionPool | Transaction);
      input(name: string, type: any, value: any): Request;
      query(command: string): Promise<{ recordset: any[] }>;
      batch(command: string): Promise<any>;
    }
    const Int: any;
    const Bit: any;
    const Date: any;
    const DateTime2: any;
    function NVarChar(length?: number): any;
    function Decimal(precision?: number, scale?: number): any;
  }
  export = sql;
}

declare module 'mssql/msnodesqlv8' {
  import sql = require('mssql');
  export = sql;
}
