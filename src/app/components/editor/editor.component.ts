import { AfterViewInit, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { QuillModule } from 'ngx-quill';
import { DocumentService } from '../../services/document.service';
import { SocketService } from '../../services/socket.service';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';
import { concatMap, EMPTY, switchMap } from 'rxjs';
import { ToastrService } from 'ngx-toastr';
import swal from 'sweetalert2';

@Component({
  selector: 'app-editor',
  imports: [QuillModule, FormsModule, CommonModule],
  templateUrl: './editor.component.html',
  styleUrl: './editor.component.css'
})
export class EditorComponent implements OnInit, AfterViewInit {
  constructor(private docService: DocumentService, private socketService: SocketService, private authService: AuthService, private router: Router, private toastr: ToastrService) {
    
  }
  content: any|null;
  collaborators : any|null;
  currentUser = {
    username: localStorage.getItem('username'),
    email: localStorage.getItem('email')
  };
  quill : any;
  documentTitle = '';
  searchQuery = '';
  showSearch = false;
  isSaving = false;
  saveStatus: 'Saved all changes' | 'Saving...' | 'Failed' = 'Saved all changes';
  lastSaved = new Date();
  isRemoteChange = false;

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

  ngAfterViewInit() {
    this.socketService.listenToDocumentUpdates().subscribe({
      next: (newContent) => {
        this.isRemoteChange = true;
        this.content = newContent;
        setTimeout(() => {
          this.isRemoteChange = false;
          console.log(`Remote update applied`);
        }, 100);
      }
    })
  }

  ngOnInit(): void {
    const docId = localStorage.getItem('docId');
    const token = this.authService.getToken();
    if(docId && token) {
      this.docService.getDocumentByDocId(docId).pipe(
        concatMap((response: any) => {
          this.content = response.data.content;
          this.collaborators = response.data.collaborators;
          this.documentTitle = response.data.title;
          console.log(response);
          return this.socketService.connectSocket(token, docId);
        }),
        concatMap((status) => {
            if(status) {
              console.log('Sockect Connection Successful');
              return this.socketService.joinRoom(this.currentUser.username);
            }
            else {
              console.log('Sockect Connection Failed')
              return EMPTY;
            }
          }),
        concatMap((joinStatus: boolean) => {
              if(joinStatus) {
                console.log(`Joined room - ${docId}`);
                return this.socketService.listenToUserUpdates();
              }
              else {
                window.alert('Unable to join room, please try again');
                return EMPTY;
              }
        })
      ).subscribe((userUpdateResponse: any) => {
        console.log(userUpdateResponse);
      })
    }
    else {
      this.router.navigateByUrl(this.router.url.replace('/editor', '/home'));
    }
  }

  handleChanges() {
    if(!this.isRemoteChange) {
      console.log('Change is triggered');
      this.isSaving = true;
      this.saveStatus = 'Saving...';
      this.socketService.saveDocument({
        id: localStorage.getItem('docId'),
        content: this.content
      }).subscribe({
        next: (saveFlag) => {
          setTimeout(() => {
            this.isSaving = false;
            if(saveFlag) this.saveStatus = 'Saved all changes';
            else this.saveStatus = 'Failed';
          }, 200);
        }
      });
    }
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
          swal.fire({
            text: result.message,
            confirmButtonText: 'Ok',
            confirmButtonColor: '#3085d6',
            icon: result.message == 'User already exists' ? 'info' : 'warning',
            timer: 2000,
            timerProgressBar: true
          })
        }
        else {
          this.collaborators.push(result.username);
          this.toggleSearch();
        }
      });
    }

    getUserInitial() {
      return this.currentUser.username?.charAt(0).toUpperCase();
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
      if (this.saveStatus == 'Failed' || this.saveStatus == 'Saving...') {
        this.saveDocument();
      }
      else {
        this.toastr.success('The latest changes are saved already.', '', {
          positionClass: 'toast-top-right',
          timeOut: 1500
        });
      }
    }

    shareDocument() {
      // Share document logic
      console.log('Sharing document');
    }

    async leaveDocument() {
    // 1. Leave the socket room (important!)
    // this.socketService.leaveRoom();
    
    const result = await swal.fire({
      title: 'Leave Document',
      text: 'Do you really want to leave this document?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, leave',
      confirmButtonColor: '#d55',
      cancelButtonText: 'No, stay',
      cancelButtonColor: '#3085d6',
      reverseButtons: true,
      focusCancel: true
    })
    if (result.isConfirmed) {
      setTimeout(() => {
        this.router.navigate(['/home']);
      }, 500);
    }
  }

}