// consts/enums
import { PushNotificationType } from "../types/pushEnums";

// externals
import { w3cwebsocket as W3CWebSocket, IMessageEvent } from "websocket";

// actions
import { getApiHostName, getApiPort, requiresSecureProtocol } from "../config";

// interfaces/types
import type { BasePushNotification } from "../types/pushTypes";

// utils
import * as logger from "./logger";

// consts/enums
import * as loggingTags from "../constants/loggingTags";

let client: W3CWebSocket | null = null;
let keepaliveTimeout: NodeJS.Timeout | null = null;
let reconnectTimeout: NodeJS.Timeout | null = null;
let storedCallback: { (data: any) } | null = null;

const RECONNECT_DELAY_MS = 3000;
const KEEPALIVE_INTERVAL_MS = 30000;

const clearKeepaliveTimeout = () => {
    if (keepaliveTimeout) {
        clearTimeout(keepaliveTimeout);
        keepaliveTimeout = null;
    }
};

const clearReconnectTimeout = () => {
    if (reconnectTimeout) {
        clearTimeout(reconnectTimeout);
        reconnectTimeout = null;
    }
};

const setKeepaliveTimeout = () => {
    clearKeepaliveTimeout();
    keepaliveTimeout = setTimeout(() => {
        logger.info("re-scheduling next keepalive", [loggingTags.KEEPALIVE]);
        setKeepaliveTimeout();
        const keepalivePayload: BasePushNotification = {
            type: PushNotificationType.KeepAlive
        };
        logger.info("send keepalive", [loggingTags.KEEPALIVE]);
        try {
            send(keepalivePayload);
        } catch (err) {
            logger.warn(`Unable to send keepalive timeout: ${err}`, [loggingTags.KEEPALIVE]);
        }
    }, KEEPALIVE_INTERVAL_MS);
};

const scheduleReconnect = () => {
    if (reconnectTimeout || !storedCallback) {
        return;
    }
    reconnectTimeout = setTimeout(() => {
        reconnectTimeout = null;
        if (storedCallback) {
            connect(storedCallback);
        }
    }, RECONNECT_DELAY_MS);
};

const buildWebSocketUrl = () => {
    const apiHostName = getApiHostName();
    const apiPort = getApiPort();
    const scheme = requiresSecureProtocol() ? "wss" : "ws";
    const portSuffix = apiPort ? `:${apiPort}` : "";
    return `${scheme}://${apiHostName}${portSuffix}/ws`;
};

const connect = (callback: { (data: any) }) => {
    clearReconnectTimeout();
    client = new W3CWebSocket(buildWebSocketUrl());
    client.onopen = () => {
        logger.info("WebSocket Client Connected", [loggingTags.WEBSOCKET]);
        setKeepaliveTimeout();
    };
    client.onclose = () => {
        logger.info("WebSocket Client Disconnected", [loggingTags.WEBSOCKET]);
        clearKeepaliveTimeout();
        scheduleReconnect();
    };
    client.onerror = () => {
        logger.warn("WebSocket Client Error", [loggingTags.WEBSOCKET]);
    };
    client.onmessage = (message: IMessageEvent) => {
        callback(message.data);
        logger.info(`Dispatched websocket message ${message.data}`, [loggingTags.WEBSOCKET]);
    };
};

export const init = (callback: { (data: any) }) => {
    storedCallback = callback;
    connect(callback);
};

export const send = (payload: any) => {
    if (!client) {
        logger.warn("WebSocket send skipped: client not initialized", [loggingTags.WEBSOCKET]);
        return;
    }
    if (client.readyState !== client.OPEN) {
        logger.warn(`WebSocket send skipped: socket not open (readyState=${client.readyState})`, [loggingTags.WEBSOCKET]);
        return;
    }
    client.send(JSON.stringify(payload));
};

export const getClient = () => client;
