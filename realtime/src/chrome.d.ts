type ExtensionContext = { windowId: number; documentUrl?: string };
type MessageSender = { id?: string; tab?: { id?: number } };

declare const chrome: {
  runtime: {
    id?: string;
    getURL(path: string): string;
    getContexts(filter: { contextTypes: string[] }): Promise<ExtensionContext[]>;
    sendMessage(message: unknown): Promise<unknown>;
    onMessage: {
      addListener(listener: (message: unknown, sender: MessageSender) => void): void;
    };
  };
  action: { onClicked: { addListener(listener: () => void): void } };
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
