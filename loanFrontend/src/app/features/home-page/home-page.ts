import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { MatIconModule } from '@angular/material/icon';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatSortModule, Sort } from '@angular/material/sort';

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
  selector: 'app-home-page',
  imports: [CommonModule, MatIconModule, MatPaginatorModule, MatSortModule],
  templateUrl: './home-page.html',
  styleUrl: './home-page.css',
})
export class HomePage implements OnInit {
  loans: LoanRecord[] = [];
  filteredLoans: LoanRecord[] = [];
  paginatedLoans: LoanRecord[] = [];
  totalLoans = 0;
  overdueLoans = 0;
  onTimeLoans = 0;
  neverReturned = 0;
  
  // Pagination
  pageSize = 10;
  pageIndex = 0;
  pageSizeOptions = [5, 10, 25, 50];

  constructor(private http: HttpClient, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.http.get<LoanRecord[]>('assets/cleaned_borrow_history2.json')
      .subscribe(data => {
        // Get data from JSON file
        let allLoans = [...data];
        
        // Get new records from localStorage
        const newRecordsJson = localStorage.getItem('newLoanRecords');
        if (newRecordsJson) {
          const newRecords: LoanRecord[] = JSON.parse(newRecordsJson);
          // Add new records at the beginning
          allLoans = [...newRecords, ...allLoans];
        }
        
        this.loans = allLoans;
        this.filteredLoans = allLoans;
        this.updatePaginatedData();
        this.calculateStats();
        this.cdr.detectChanges();
      });
  }

  calculateStats() {
    this.totalLoans = this.loans.length;
    this.overdueLoans = this.loans.filter(loan => loan.Status === 'Overdue').length;
    this.onTimeLoans = this.loans.filter(loan => loan.Status === 'On-Time').length;
    this.neverReturned = this.loans.filter(loan => loan.Status === 'Never Returned').length;
  }

  filterByStatus(status: string) {
    if (status === 'All') {
      this.filteredLoans = this.loans;
    } else {
      this.filteredLoans = this.loans.filter(loan => loan.Status === status);
    }
    this.pageIndex = 0;
    this.updatePaginatedData();
  }

  onPageChange(event: PageEvent) {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    this.updatePaginatedData();
  }

  updatePaginatedData() {
    const startIndex = this.pageIndex * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.paginatedLoans = this.filteredLoans.slice(startIndex, endIndex);
  }

  sortData(sort: Sort) {
    const data = this.filteredLoans.slice();
    if (!sort.active || sort.direction === '') {
      this.filteredLoans = data;
      this.updatePaginatedData();
      return;
    }

    this.filteredLoans = data.sort((a, b) => {
      const isAsc = sort.direction === 'asc';
      switch (sort.active) {
        case 'userId':
          return this.compare(a['User ID'], b['User ID'], isAsc);
        case 'date':
          return this.compare(a['Date'], b['Date'], isAsc);
        case 'item':
          return this.compare(a['Item'], b['Item'], isAsc);
        case 'department':
          return this.compare(a['Department'], b['Department'], isAsc);
        case 'status':
          return this.compare(a['Status'], b['Status'], isAsc);
        case 'condition':
          return this.compare(a['Condition'], b['Condition'], isAsc);
        case 'overdueDays':
          return this.compare(a['Overdue Days'], b['Overdue Days'], isAsc);
        default:
          return 0;
      }
    });
    this.pageIndex = 0;
    this.updatePaginatedData();
  }

  compare(a: string | number, b: string | number, isAsc: boolean): number {
    return (a < b ? -1 : 1) * (isAsc ? 1 : -1);
  }

  downloadJSON() {
    const dataStr = JSON.stringify(this.loans, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `loan_records_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }
}
