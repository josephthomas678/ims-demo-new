import { Component, OnInit, ViewChild } from "@angular/core";
import { FormBuilder, FormGroup } from "@angular/forms";
import { ModalComponent } from "angular-custom-modal";
import { FlatpickrOptions } from "ng2-flatpickr";
import { PostAuthService } from "src/app/service/post-auth.service";

@Component({
  selector: "app-history",
  templateUrl: "./history.component.html",
  styleUrls: ["./history.component.css"],
})

export class HistoryComponent implements OnInit {
  @ViewChild("viewRowModal") viewRowModal!: ModalComponent;
  @ViewChild("viewStockModal") viewStockModal!: ModalComponent;
  deliveredFilterForm!: FormGroup;
  defaultDate: any;
  salesorderCalendar: FlatpickrOptions;
  userRoleLevel: number = 1;
  userName: any;
  previewDeliveryData: any = {};
  salesmanList: any[] = [];
  deliveredList: any[] = [];
  previewDeliveryList: any[] = [];
  stockDetailsInvoiceList: any[] = [];
  salesmanStats: any[] = [];
  companyList: any[] = [];
  duplicateInvoiceList: string[] = [];
  filteredStockList: any[] = [];
  filteredStockNames: string[] = [];
  stockCols: any[] = [];
  selectedName: string | null = null;
  search = "";
  totalItems = 0;
  page = 1;
  size = 10;
  selectedCompany: number = 0;
  duplicateInvoiceCount = 0;
  itemsLoad = false;
  loadingSalesmanStats: boolean = false;
  showNameFilter: boolean = false;
  pageSize = 20;
  totalPages = 0;
  currentPage = 1;
  pageSizeINV = 10;
  totalPagesINV = 1;
  pagedStockDetails: any[] = [];

  cols: any[] = [
    { field: "sequence", title: "Delivery No", slot: "sequence" },
    { field: "assignee", title: "Delivered By", slot: "userId" },
    { field: "status", title: "Status", slot: "status" },
    { field: "createdOn", title: "Date", slot: "createdOn" },
    { field: "distance", title: "Distance", slot: "distance" },
    { field: "timeTaken", title: "Time Taken", slot: "timeTaken" },
    { field: "action", title: "Action", sort: false, headerClass: "justify-center" },
  ];

  invoiceStatusMap: { [key: number]: string } = {
    0: "Picked Up",
    1: "Delivered",
  };

  filteredDeliveryListParams = {
    salesorderStartDate: "",
    salesorderEndDate: "",
    salesManId: "",
    search: "",
    page: 1,
    size: 10,
    companyId: 0
  };

  constructor(
    public fb: FormBuilder,
    private service: PostAuthService,
  ) {
    const today = new Date();
    const sevenDaysEarlier = new Date();
    sevenDaysEarlier.setDate(today.getDate());
    this.defaultDate = null;
    this.deliveredFilterForm = this.fb.group({
      date3: [null],
    });
    this.salesorderCalendar = {
      defaultDate: "",
      dateFormat: "Y-m-d",
      mode: "range",
      position: "auto left",
    };
    const userRole = JSON.parse(atob(atob(localStorage.getItem("userRole") || "")));
    const userName = atob(atob(atob(localStorage.getItem("userName") || "")));
    this.userName = userName;
    this.userRoleLevel = userRole.roleLevelFlag;
    if (this.userRoleLevel == 5) {
      this.selectedCompany = Number(atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}'))));
    } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
      this.companyList = JSON.parse(atob(atob(localStorage.getItem("userCompanies") || '')));
      this.companyList = this.companyList.map((element: any) => {
        return {
          companyId: element.userCompanyMasterId?.companyId,
          companyName: element.userCompanyMasterId?.companyName
        };
      });
      this.selectedCompany = Number(atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}'))));
    }
  }

  ngOnInit(): void {
    this.updatePagedData();
    const today = new Date();
    const formattedToday = this.formatDate(today);
    this.deliveredFilterForm = this.fb.group({
      date3: [`${formattedToday} to ${formattedToday}`],
    });
    this.salesorderCalendar = {
      defaultDate: `${formattedToday} to ${formattedToday}`,
      dateFormat: "Y-m-d",
      mode: "range",
      position: "auto left",
    };
    this.filteredDeliveryListParams["salesorderStartDate"] = formattedToday;
    this.filteredDeliveryListParams["salesorderEndDate"] = formattedToday;
    this.filteredDeliveryListParams["companyId"] = this.selectedCompany;
    this.filterDeliveredListbyAdmin();
    this.getDatasForPurchase();
  }

  private capitalizeWords(value: string): string {
    if (!value) return 'N/A';
    return value
      .toLowerCase()
      .split(/\s+/)
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }

  toUpperCase(text: string): string {
    return text.toUpperCase();
  }

  getDatasForPurchase() {
    this.service
      .getDatasForPurchase({ company_id: this.selectedCompany })
      .subscribe((rData: any) => {
        if (rData.status == "Success") {
          this.salesmanList = rData.data.userList;
        }
      });
  }

  DateFilter(event: any, type = false) {
    const value = !type ? event.target.value : event;
    const [startDate, endDate] = value
      .split("to")
      .map((date: string) => date.trim());
    if (startDate && endDate) {
      this.filteredDeliveryListParams["salesorderStartDate"] = startDate;
      this.filteredDeliveryListParams["salesorderEndDate"] = endDate;
    } else if (startDate) {
      this.filteredDeliveryListParams["salesorderStartDate"] = startDate;
      this.filteredDeliveryListParams["salesorderEndDate"] = startDate;
    }
  }

  formatDate(date: Date): string {
    return date.toISOString().split("T")[0];
  }

  filterDeliveredListbyAdmin() {
    this.itemsLoad = true;
    this.filteredDeliveryListParams.companyId = this.selectedCompany;
    this.service.getDeliveredInvoicesbyAdmin(this.filteredDeliveryListParams).subscribe((res: any) => {
      this.deliveredList = (res.data.items || []).map((item: any) => ({
        ...item,
        disableDeliver: item.status === 1,
      }));

      this.totalItems = res.data.totalElements;
      this.itemsLoad = false;
    });
    this.getSalesmanStats();
  }

  getSalesmanStats() {
    this.loadingSalesmanStats = true;
    this.filteredDeliveryListParams.companyId = this.selectedCompany;
    this.service.getSalesmanStats(this.filteredDeliveryListParams)
      .subscribe({
        next: (res: any) => {
          this.salesmanStats = res.data || [];
        },
        error: (err) => {
          console.error("Error fetching salesman stats:", err);
          this.salesmanStats = [];
        },
        complete: () => {
          this.loadingSalesmanStats = false;
        }
      });
  }

  getTotalHours(seconds: number | null | undefined): string {
    if (!seconds) return '-';
    return (seconds / 3600).toFixed(2) + ' Hrs';
  }

  onPageChange(event: any) {
    if (event.current_page === this.page && event.pagesize === this.size) return;
    this.filteredDeliveryListParams.page = event.current_page;
    this.filteredDeliveryListParams.size = event.pagesize;
    this.filterDeliveredListbyAdmin();
  }

  getDistanceKm(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371;
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) *
      Math.cos(this.deg2rad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }

  calculateDeliveryDistance(pickup: string, dropoff: string): string {
    if (!pickup || !dropoff) return "N/A";
    const [lat1, lon1] = pickup.split(",").map(Number);
    const [lat2, lon2] = (dropoff ?? "").toString().split(",").map(Number);
    const km = this.getDistanceKm(lat1, lon1, lat2, lon2);
    return `${km.toFixed(2)} km`;
  }

  calculateTimeTaken(
    pickupTime: string | Date,
    dropoffTime: string | Date
  ): string {
    const start = new Date(pickupTime).getTime();
    const end = new Date(dropoffTime).getTime();
    const diffMs = end - start;
    if (diffMs < 0) return "Invalid time range";
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    const diffSeconds = Math.floor((diffMs % (1000 * 60)) / 1000);
    return `${diffHours}h ${diffMinutes}m ${diffSeconds}s`;
  }

  openViewModal(deliveryId: any): void {
    this.service.getPreviewDeliveryItemsById({ deliveredId: deliveryId }).subscribe((rData: any) => {
      if (rData.status === "Success") {
        this.previewDeliveryData = rData.data;
        this.previewDeliveryList = rData.data.deliveryItems;
        this.viewRowModal.open();
      }
    });
  }

  trackByIndex(index: number, item: any): number {
    return index;
  }

  prepareNameFilter(type: number) {
    this.showNameFilter = [0, 1, 3].includes(type);
    if (this.showNameFilter) {
      this.filteredStockNames = Array.from(
        new Set(
          (this.stockDetailsInvoiceList || [])
            .map(s => s.name)
            .filter(n => n && n.trim() !== '')
        )
      ).sort();
    } else {
      this.filteredStockNames = [];
      this.selectedName = null;
    }
  }

  get filteredStockDetailsList(): any[] {
    if (!this.selectedName) return this.stockDetailsInvoiceList;
    return this.stockDetailsInvoiceList.filter(s => s.name === this.selectedName);
  }

  updatePagedData() {
    const list = this.filteredStockDetailsList || [];
    this.totalPagesINV = Math.ceil(list.length / this.pageSizeINV);
    if (this.currentPage > this.totalPagesINV) this.currentPage = this.totalPagesINV || 1;

    const start = (this.currentPage - 1) * this.pageSizeINV;
    const end = start + this.pageSizeINV;
    this.pagedStockDetails = list.slice(start, end);
  }

  nextPage() {
    if (this.currentPage < this.totalPagesINV) {
      this.currentPage++;
      this.updatePagedData();
    }
  }

  prevPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
      this.updatePagedData();
    }
  }

  onNameFilterChange() {
    this.currentPage = 1;
    this.updatePagedData();
  }

  toggleStockModal(type: number) {
    this.loadingSalesmanStats = true;
    this.stockDetailsInvoiceList = [];
    this.duplicateInvoiceCount = 0;
    this.duplicateInvoiceList = [];
    this.filteredStockNames = [];
    this.selectedName = null;
    const payload = {
      salesorderStartDate: this.filteredDeliveryListParams["salesorderStartDate"],
      salesorderEndDate: this.filteredDeliveryListParams["salesorderEndDate"],
      salesManId: this.filteredDeliveryListParams["salesManId"],
      companyId: this.filteredDeliveryListParams["companyId"],
      type: type
    };
    this.service.getInvoiceListByType(payload).subscribe({
      next: (response: any) => {
        const resultArray = Array.isArray(response) ? response : response.data || [];
        this.stockDetailsInvoiceList = resultArray.map((item: any, index: number) => ({
          siNo: index + 1,
          invoiceNumber: item.invoiceNumber ? item.invoiceNumber.trim() : 'N/A',
          name: item.name ? this.capitalizeWords(item.name.trim()) : 'N/A'
        }));
        const invoiceCountMap: Record<string, number> = {};
        this.stockDetailsInvoiceList.forEach(row => {
          const invoice = (row.invoiceNumber ?? '').trim();
          if (invoice && invoice !== 'N/A') {
            invoiceCountMap[invoice] = (invoiceCountMap[invoice] || 0) + 1;
          }
        });
        this.duplicateInvoiceList = Object.entries(invoiceCountMap)
          .filter(([_, count]) => count > 1)
          .map(([invoice, _]) => invoice);
        this.duplicateInvoiceCount = this.duplicateInvoiceList.length;
        this.stockDetailsInvoiceList = this.stockDetailsInvoiceList.map(row => ({
          ...row,
          isDuplicate: this.duplicateInvoiceList.includes((row.invoiceNumber ?? '').trim())
        }));
        this.showNameFilter = [0, 1, 3].includes(type);
        if (this.showNameFilter) {
          this.filteredStockNames = Array.from(
            new Set(this.stockDetailsInvoiceList.map(item => item.name))
          );
        }
        this.currentPage = 1;
        this.updatePagedData();
        this.loadingSalesmanStats = false;
        this.viewStockModal.open();
      },
      error: (err: any) => {
        console.error("Failed to load invoice list", err);
        this.loadingSalesmanStats = false;
      }
    });
  }
}
