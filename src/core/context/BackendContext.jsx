import React, { createContext, useContext } from 'react';
import { FirestoreOrderRepository } from '../../backend/firebase/FirestoreOrderRepository';
import { FirestoreCatalogRepository } from '../../backend/firebase/FirestoreCatalogRepository';
import { FirebaseAuthService } from '../../backend/firebase/FirebaseAuthService';
import { FirestoreUserRepository } from '../../backend/firebase/FirestoreUserRepository';
import { FirestoreCmsRepository } from '../../backend/firebase/FirestoreCmsRepository';
import { FirestoreNotificationService } from '../../backend/firebase/FirestoreNotificationService';

const defaultBackend = {
  orders: FirestoreOrderRepository,
  catalog: FirestoreCatalogRepository,
  auth: FirebaseAuthService,
  users: FirestoreUserRepository,
  cms: FirestoreCmsRepository,
  notifications: FirestoreNotificationService
};

const BackendContext = createContext(defaultBackend);

export const BackendProvider = ({ backend, children }) => {
  const value = backend ? { ...defaultBackend, ...backend } : defaultBackend;
  return (
    <BackendContext.Provider value={value}>
      {children}
    </BackendContext.Provider>
  );
};

export const useBackend = () => useContext(BackendContext);
