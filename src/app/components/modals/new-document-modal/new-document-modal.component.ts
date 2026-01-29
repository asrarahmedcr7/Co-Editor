import { Component, EventEmitter, Output, Input, OnInit, HostListener } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { debounceTime, distinctUntilChanged, switchMap } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { CommonModule } from '@angular/common';
import { UserService } from '../../../services/user.service';

interface User {
  username: string;
  email?: string;
}

@Component({
  selector: 'app-new-document-modal',
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './new-document-modal.component.html',
  styleUrl: './new-document-modal.component.css'
})
export class NewDocumentModalComponent implements OnInit {
  @Output() closed = new EventEmitter<void>();
  @Output() created = new EventEmitter<any>();
  
  documentForm: FormGroup;
  selectedCollaborators: User[] = [];
  searchQuery = '';
  searchResults: User[] = [];
  showSearchResults = false;
  isSubmitting = false;
  private searchSubject = new Subject<string>();
  
  // Mock user data - replace with API call
  private allUsers: User[] = [];
  
  constructor(private fb: FormBuilder, private userService: UserService) {
    this.documentForm = this.fb.group({
      title: ['Untitled Document', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.maxLength(200)]]
    });
    this.userService.getAllUsers().subscribe(
      (response : any) => {
        this.allUsers = response.users;
      }
    )
  }
  
  ngOnInit() {
    // Setup search with debounce
    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap(query => this.searchUsersAPI(query))
    ).subscribe(results => {
      this.searchResults = results;
    });
  }
  
  // Form getters for easier access
  get title() { return this.documentForm.get('title'); }
  get description() { return this.documentForm.get('description'); }
  
  searchUsers() {
    console.log(this.searchQuery)
    if (this.searchQuery.trim().length >= 2) {
      this.searchSubject.next(this.searchQuery.trim());
      this.showSearchResults = true;
    } else {
      this.searchResults = [];
    }
  }
  
  private searchUsersAPI(query: string): Promise<User[]> {
    // Simulate API call
    return new Promise(resolve => {
      setTimeout(() => {
        const filtered = this.allUsers.filter(user =>
          user.username.toLowerCase().includes(query.toLowerCase()) ||
          user.email?.toLowerCase().includes(query.toLowerCase())
        );
        resolve(filtered);
      }, 200);
    });
  }
  
  addCollaborator(user: User) {
    // Check if already added
    const alreadyAdded = this.selectedCollaborators.some(
      collab => collab.username === user.username
    );
    
    if (!alreadyAdded) {
      this.selectedCollaborators.push(user);
      this.searchQuery = '';
      this.searchResults = [];
      this.showSearchResults = false;
    }
  }
  
  removeCollaborator(user: User) {
    this.selectedCollaborators = this.selectedCollaborators.filter(
      collab => collab.username !== user.username
    );
  }
  
  onSubmit() {
    if (this.documentForm.valid) {
      this.isSubmitting = true;
      
      const documentData = {
        ...this.documentForm.value,
        collaborators: this.selectedCollaborators.map(user => user.username)
      };
      
      // Simulate API call
      setTimeout(() => {
        this.created.emit(documentData);
        this.isSubmitting = false;
        this.close();
      }, 1000);
    } else {
      // Mark all fields as touched to show errors
      this.documentForm.markAllAsTouched();
    }
  }
  
  close() {
    this.closed.emit();
  }
  
  // Click outside to close
  @HostListener('document:keydown.escape')
  onEscape() {
    this.close();
  }
}