import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
@Injectable({
  providedIn: 'root'
})
export class DocumentService {

  constructor(private http: HttpClient) { }

  private api_url = 'http://localhost:8080/api/documents'

  getDocumentsByUserId(userId: string) {
    return this.http.get(`${this.api_url}/byUser/${userId}`)
  }

  getDocumentByDocId(docId: string) {
    return this.http.get(`${this.api_url}/${docId}`);
  }

  addCollaborator(docId: string, username: string) {
    return this.http.post(`${this.api_url}/${docId}/add-collaborator`, { username });
  }

  createDocument(creator: string, collaborators: string[]) {
    return this.http.post(`${this.api_url}/create`, { creator, collaborators });
  }

}
