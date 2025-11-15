import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { QuillModule } from 'ngx-quill';
import { DocumentService } from '../../services/document.service';
import { SocketService } from '../../services/socket.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-editor',
  imports: [QuillModule, FormsModule, CommonModule],
  templateUrl: './editor.component.html',
  styleUrl: './editor.component.css'
})
export class EditorComponent implements OnInit {
  constructor(private docService: DocumentService, private socketService: SocketService) {
    
  }
  content: any|null;
  usersInDoc = [
  { name: 'Alice Johnson' },
  { name: 'Bob Smith' }
  ];
  ngOnInit(): void {
    const docId = localStorage.getItem('docId');
    if(docId) this.docService.getDocumentByDocId(docId).subscribe({
      next: (response: any) => {
        this.content = response.data.content;
        console.log(response)
        this.socketService.sendMessage('join', {docId});
        this.socketService.listenToUpdates().subscribe({
          next: (newContent) => {
            this.content = newContent;
          }
        })
      }
    });
  }
  handleChanges() {
    this.socketService.sendMessage('save', {
      id: localStorage.getItem('docId'),
      content: this.content
    })
  }
  addUser() {
    const name = prompt('Enter the name of the new user:');
    if (name && name.trim() !== '') {
      this.usersInDoc.push({ name: name.trim() });
    }
  }
}
