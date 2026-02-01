import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

interface LoanRecord {
  'User ID': string;
  'Date': string;
  'Item': string;
  'Department': string;
  'Status': string;
  'Condition': string;
  'Overdue Days': number;
}

@Component({
  selector: 'app-upload-json',
  imports: [CommonModule],
  templateUrl: './upload-json.html',
  styleUrl: './upload-json.css'
})
export class UploadJson {
  uploadedData: LoanRecord[] = [];
  selectedRecords: Set<number> = new Set();
  fileName: string = '';
  errorMessage: string = '';
  showPreview: boolean = false;

  constructor(private router: Router) {}

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.fileName = file.name;
      this.errorMessage = '';
      
      const reader = new FileReader();
      reader.onload = (e: any) => {
        try {
          const json = JSON.parse(e.target.result);
          if (Array.isArray(json)) {
            this.uploadedData = json;
            this.showPreview = true;
            // Select all by default
            this.uploadedData.forEach((_, index) => this.selectedRecords.add(index));
          } else {
            this.errorMessage = 'Invalid JSON format. Expected an array of records.';
          }
        } catch (error) {
          this.errorMessage = 'Error parsing JSON file. Please check the file format.';
        }
      };
      reader.readAsText(file);
    }
  }

  toggleSelection(index: number) {
    if (this.selectedRecords.has(index)) {
      this.selectedRecords.delete(index);
    } else {
      this.selectedRecords.add(index);
    }
  }

  toggleSelectAll() {
    if (this.selectedRecords.size === this.uploadedData.length) {
      this.selectedRecords.clear();
    } else {
      this.uploadedData.forEach((_, index) => this.selectedRecords.add(index));
    }
  }

  isSelected(index: number): boolean {
    return this.selectedRecords.has(index);
  }

  getSelectedCount(): number {
    return this.selectedRecords.size;
  }

  submitSelectedRecords() {
    if (this.selectedRecords.size === 0) {
      this.errorMessage = 'Please select at least one record to submit.';
      return;
    }

    const selectedData = this.uploadedData.filter((_, index) => this.selectedRecords.has(index));
    
    // Get existing records from localStorage
    const existingRecordsStr = localStorage.getItem('newLoanRecords');
    const existingRecords = existingRecordsStr ? JSON.parse(existingRecordsStr) : [];
    
    // Add selected records
    const updatedRecords = [...existingRecords, ...selectedData];
    localStorage.setItem('newLoanRecords', JSON.stringify(updatedRecords));
    
    // Navigate to dashboard
    this.router.navigate(['/']);
  }

  cancel() {
    this.uploadedData = [];
    this.selectedRecords.clear();
    this.fileName = '';
    this.errorMessage = '';
    this.showPreview = false;
  }
}
