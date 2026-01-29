import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { AuthService } from './auth.service';
import { Observable } from 'rxjs';
@Injectable({
  providedIn: 'root'
})
export class SocketService {

  private socket: Socket | null = null;
  private apiUrl = "http://localhost:8080";

  constructor(private authService: AuthService) { }

  connectSocket(authToken: string, documentId: string) {
    return new Observable((observer) => {
        this.socket = io(this.apiUrl, {
        query: { token: authToken, docId: documentId },
        transports: ['websocket'],
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000
      })

      this.socket.on('connect', () => {
        observer.next(true);
      });

      this.socket.on('disconnect', () => {
        observer.next(false);
      });
    })
  }

    listenToDocumentUpdates() {
      return new Observable((observer) => {
        this.socket?.on('update', (message: string) => {
          observer.next(message);
        });
      })
    }

    listenToUserUpdates() {
      return new Observable((observer) => {
        this.socket?.on('user-joined', (username: string) => {
          observer.next({
            username,
            status: 'Online'
          })
        });
        this.socket?.on('user-disconnected', (username: string) => {
          observer.next({
            username,
            status: 'Disconnected'
          })
        });
      })
    }

  saveDocument(content : any) : Observable<boolean>{
    return new Observable((observer) => {
      this.socket?.emit('save', content, (ack: any) => {
        if(ack.success) {
          observer.next(true);
          observer.complete();
        }
        observer.next(false);
      });
    })
  }

  joinRoom(username: any) : Observable<boolean>{
    return new Observable((observer) => {
      this.socket?.emit('join', username, (ack: any) => {
        if(ack.success) {
          observer.next(true);
          observer.complete();
        }
        observer.next(false);
      });
    })
  }

  disconnectSocket() {
    if (this.socket) {
      this.socket.disconnect();
      console.log('Disconnected from WebSocket server');
    }
  }
}
