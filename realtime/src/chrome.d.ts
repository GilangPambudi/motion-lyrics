type ExtensionEvent<T extends (...args: never[]) => void> = { addListener(listener: T): void };
type ExtensionPort = {
  name: string;
  postMessage(message: unknown): void;
  onMessage: ExtensionEvent<(message: unknown) => void>;
  onDisconnect: ExtensionEvent<() => void>;
};

declare const chrome: {
  runtime: {
    id?: string;
    lastError?: { message?: string };
    getURL(path: string): string;
    getContexts(filter: {
      contextTypes: string[];
    }): Promise<{ windowId: number; documentUrl?: string }[]>;
    onMessage: ExtensionEvent<
      (message: unknown, sender: unknown, reply: (answer: unknown) => void) => void
    >;
    onConnect: ExtensionEvent<(port: ExtensionPort) => void>;
  };
  tabs: {
    query(filter: { url: string }): Promise<{ id?: number; windowId: number }[]>;
    getCurrent(): Promise<{ id?: number } | undefined>;
    create(options: { url: string }): Promise<unknown>;
    update(tabId: number, options: { active: boolean }): Promise<unknown>;
    sendMessage(tabId: number, message: unknown): Promise<unknown>;
    connect(tabId: number, options: { name: string }): ExtensionPort;
  };
  scripting: {
    executeScript(options: { target: { tabId: number }; files: string[] }): Promise<unknown>;
  };
  windows: {
    create(options: {
      url: string;
      type: "popup";
      width: number;
      height: number;
    }): Promise<unknown>;
    update(id: number, options: { focused: boolean }): Promise<unknown>;
  };
};

declare module "js-yaml" {
  export const load: (source: string) => unknown;
}

declare module "react-dom" {
  export const flushSync: (update: () => void) => void;
}

declare module "react-dom/client" {
  import type { ReactNode } from "react";
  export const createRoot: (container: Element) => { render(node: ReactNode): void };
}
