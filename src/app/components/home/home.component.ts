import { Component, OnInit } from '@angular/core';
import { DocumentService } from '../../services/document.service';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { NewDocumentModalComponent } from '../modals/new-document-modal/new-document-modal.component';

@Component({
  selector: 'app-home',
  imports: [CommonModule, NewDocumentModalComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  username?: string | null;
  email?: string | null;
  documents: any;
  loading: boolean = true;
  showCreateDocumentForm: boolean = false;
  constructor(private docService: DocumentService, private router: Router) {
      this.documents = [];
  }

  ngOnInit(): void {
    const userId = localStorage.getItem('userId');
    this.username = localStorage.getItem('username');
    this.email = localStorage.getItem('email');
    if(userId != null) {
      this.docService.getDocumentsByUserId(userId).subscribe({
        next: (response: any) => {
          console.log(response.data);
          this.documents = response.data;
        }
      });
    }
  }

  handleClick(docId: string) {
    localStorage.setItem('docId', docId);
    this.router.navigateByUrl(`/editor`);
  }

  toggleCreateDocument() {
    this.showCreateDocumentForm = !this.showCreateDocumentForm;
  }

  onDocumentCreated(createdDocument: any) {
    this.toggleCreateDocument();
    console.log(createdDocument);
  }

}
