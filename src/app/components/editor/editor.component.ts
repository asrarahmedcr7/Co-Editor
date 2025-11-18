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
  collaborators : any|null;
  currentUser = {
    username: 'you',
    email: 'you@example.com'
  };

  documentTitle = '';
  searchQuery = '';
  showSearch = false;
  isSaving = false;
  lastSaved = new Date();

  editorConfig = {
    toolbar: [
      ['bold', 'italic', 'underline', 'strike'],
      ['blockquote', 'code-block'],
      [{ 'header': 1 }, { 'header': 2 }],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'script': 'sub'}, { 'script': 'super' }],
      [{ 'indent': '-1'}, { 'indent': '+1' }],
      [{ 'direction': 'rtl' }],
      [{ 'size': ['small', false, 'large', 'huge'] }],
      [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
      [{ 'color': [] }, { 'background': [] }],
      [{ 'font': [] }],
      [{ 'align': [] }],
      ['clean'],
      ['link', 'image', 'video']
    ]
  };

  ngOnInit(): void {
    const docId = localStorage.getItem('docId');
    if(docId) this.docService.getDocumentByDocId(docId).subscribe({
      next: (response: any) => {
        this.content = response.data.content;
        this.collaborators = response.data.collaborators;
        this.documentTitle = response.data.title;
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

  toggleSearch() {
    this.showSearch = !this.showSearch;
    if (!this.showSearch) {
      this.searchQuery = '';
    }
  }

  addCollaborator() {
    const docId = localStorage.getItem('docId');
    if(docId) this.docService.addCollaborator(docId, this.searchQuery)
      .subscribe((result : any) => {
        if(result.success == false) {
          window.alert(result.message);
        }
        else {
          this.collaborators.push(result.username);

          // Notify via socket (optional)
          // this.socket.emit("collab-added", { docId: this.docId, user: newUser });

          this.toggleSearch();
        }
      });
    }

    getUserInitial() {
      return this.currentUser.username.charAt(0).toUpperCase();
    }

    getColorForName(name: string) {
      const colors = ['#4361ee', '#3f37c9', '#4895ef', '#4cc9f0', '#560bad', '#b5179e'];
      const index = name.charCodeAt(0) % colors.length;
      return colors[index];
    }

    newDocument() {
      // New document logic
      console.log('Creating new document');
    }

    saveDocument() {
      // Save document logic
      console.log('Saving document');
    }

    shareDocument() {
      // Share document logic
      console.log('Sharing document');
    }
}