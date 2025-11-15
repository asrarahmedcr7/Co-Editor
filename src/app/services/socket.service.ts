import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { AuthService } from './auth.service';
import { EditorComponent } from '../components/editor/editor.component';
import { Observable } from 'rxjs';
@Injectable({
  providedIn: 'root'
})
export class SocketService {

  private socket: Socket | null = null;
  private apiUrl = "http://localhost:8080";

  constructor(private authService: AuthService) { }

  connectSocket(authToken: string) {
    this.socket = io(this.apiUrl,{
      query: { token: authToken },
      transports: ['websocket']
    })

    this.socket.on('connect', () => {
      console.log('Connected to WebSocket server');
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from WebSocket server');
    });
  }

    listenToUpdates() {
      return new Observable((observer) => {
        this.socket?.on('update', (message: any) => {
          observer.next(message);
        });
      })
    }

  sendMessage(event: string, data: any) {
    if (this.socket) {
      this.socket.emit(event, data);
    }
  }

  disconnectSocket() {
    if (this.socket) {
      this.socket.disconnect();
      console.log('Disconnected from WebSocket server');
    }
  }
}
