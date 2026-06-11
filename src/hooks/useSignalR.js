import { useEffect, useRef } from 'react';
import * as signalR from '@microsoft/signalr';

const HUB_URL = import.meta.env.VITE_SIGNALR_URL;

export default function useSignalR(handlers = {}) {
  const connectionRef = useRef(null);

  useEffect(() => {
    const connection = new signalR.HubConnectionBuilder()
      .withUrl(HUB_URL, { accessTokenFactory: () => localStorage.getItem('token') })
      .withAutomaticReconnect()
      .build();

    connection.start().then(() => {
      connection.invoke('JoinStaffGroup');
    }).catch(() => {});

    if (handlers.onNewOrder) connection.on('NewOrderPlaced', handlers.onNewOrder);
    if (handlers.onOrderStatus) connection.on('OrderStatusUpdated', handlers.onOrderStatus);
    if (handlers.onKitchenReady) connection.on('KitchenItemReady', handlers.onKitchenReady);
    if (handlers.onTableStatus) connection.on('TableStatusChanged', handlers.onTableStatus);
    if (handlers.onPayment) connection.on('PaymentConfirmed', handlers.onPayment);

    connectionRef.current = connection;
    return () => { connection.stop(); };
  }, []);

  return connectionRef;
}