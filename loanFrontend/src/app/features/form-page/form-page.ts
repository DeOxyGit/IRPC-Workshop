import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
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
  selector: 'app-form-page',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './form-page.html',
  styleUrl: './form-page.css',
})
export class FormPage implements OnInit {
  loanForm!: FormGroup;
  submitted = false;
  successMessage = '';
  errorMessage = '';

  items = ['Macbook Pro', 'iPad Pro', 'DSLR Camera', 'Projector', 'VR Headset', 'Wacom Tablet'];
  departments = ['Engineering', 'IT', 'Business', 'Design', 'Marketing'];
  statuses = ['On-Time', 'Late', 'Overdue', 'Never Returned'];
  conditions = ['Good', 'Scratched', 'Broken', 'Unknown'];

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router
  ) {}

  ngOnInit() {
    this.loanForm = this.fb.group({
      userId: ['', [Validators.required, Validators.pattern(/^U\d{3}$/)]],
      date: ['', Validators.required],
      item: ['', Validators.required],
      department: ['', Validators.required],
      status: ['On-Time', Validators.required],
      condition: ['Good', Validators.required],
      overdueDays: [0, [Validators.required, Validators.min(0)]]
    });
  }

  onSubmit() {
    this.submitted = true;
    this.successMessage = '';
    this.errorMessage = '';

    if (this.loanForm.invalid) {
      return;
    }

    const formValue = this.loanForm.value;
    const loanRecord: LoanRecord = {
      'User ID': formValue.userId,
      'Date': formValue.date,
      'Item': formValue.item,
      'Department': formValue.department,
      'Status': formValue.status,
      'Condition': formValue.condition,
      'Overdue Days': formValue.overdueDays
    };

    // Save to localStorage
    const existingRecords = localStorage.getItem('newLoanRecords');
    let records: LoanRecord[] = existingRecords ? JSON.parse(existingRecords) : [];
    records.push(loanRecord);
    localStorage.setItem('newLoanRecords', JSON.stringify(records));
    
    console.log('Loan record saved:', loanRecord);
    
    // Show success message
    this.successMessage = 'Loan record created successfully! Redirecting to dashboard...';
    
    // Reset form
    this.loanForm.reset({
      status: 'On-Time',
      condition: 'Good',
      overdueDays: 0
    });
    this.submitted = false;

    // Redirect to dashboard after 1.5 seconds
    setTimeout(() => {
      this.router.navigate(['/']);
    }, 1500);
  }

  get f() {
    return this.loanForm.controls;
  }
}
