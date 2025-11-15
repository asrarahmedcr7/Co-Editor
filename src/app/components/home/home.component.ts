import { Component, OnInit } from '@angular/core';
import { DocumentService } from '../../services/document.service';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { DocumentDTO } from '../../models/document-dto';

@Component({
  selector: 'app-home',
  imports: [CommonModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent implements OnInit {
  
  documents: any;
  loading: boolean = true;
  constructor(private docService: DocumentService, private router: Router) {
      this.documents = [];
  }

  ngOnInit(): void {
    const userId = localStorage.getItem('userId');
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

}
