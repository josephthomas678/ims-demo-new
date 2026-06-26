import { Component } from "@angular/core";
import { FormBuilder, FormGroup, Validators } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { FlatpickrOptions } from "ng2-flatpickr";
import { debounceTime, Subject, switchMap } from "rxjs";
import { AppService } from "src/app/service/app.service";
import { PostAuthService } from "src/app/service/post-auth.service";
import Swal from "sweetalert2";

@Component({
  selector: "app-delivery",
  templateUrl: "./delivery.component.html",
  styleUrls: ["./delivery.component.css"],
})
export class DeliveryComponent {
  page = 1;
  size = 10; 
  Math = Math;
  totalItems = 0;
  itemsLoad=false;
  searchSubject = new Subject<string>();
  userId: string | null = null;
  customerInvoiceList: any[] = [];
  deliveredList: any[] = [];
  branchId: any = "";
  deliveredFilterForm!: FormGroup;
  defaultDate: any;
  salesorderCalendar: FlatpickrOptions;
  salesForm!: FormGroup;
  totalInvoiceAmount: string = "";
  invoiceNumber: string = "";
  invoiceDate: string = "";
  userRoleLevel: number = 1;
  companyList: any[] = [];
  branchList: any[] = [];
  customerList: any[] = [];
  salesMargin: any = 0;
  isSelectAll = false;
  isSubmitForm = false;
  previousValues: { [key: number]: string } = {};
  salesorderId!: any;
  selectedCustomer: any;
  customername: string = "";
  minDate!: string;
  maxDate!: string;
  companyId: any = "";


  // invoiceTypeOptions = [
  //   { label: "Sales", value: 0 },
  //   { label: "Purchase", value: 1 },
  //   { label: "Branch Transfer", value: 2 },
  // ];

    invoiceTypeOptions = [
      { label: "Invoices", value: 0 },
      { label: "Sales Orders", value: 3 },
      { label: "Purchase", value: 1 },
      { label: "Pick up And Drop", value: 4 },
      { label: "Collection", value: 5 },
      { label: "Branch Transfer", value: 2 },
  ];

  invoiceTypeMap: { [key: number]: string } = {
    0: "Sales",
    1: "Purchase",
    2: "Branch Transfer",
  };

  invoiceStatusMap: { [key: number]: string } = {
    0: "Picked Up",
    1: "Delivered",
  };

  invoiceListParams = {
    userId: "",
    salesorderStartDate: "",
    salesorderEndDate: "",
    page: 1,
    size: 20,
  };

 cols: any[] = [
  { field: 'invoiceNumber', title: 'Invoice No', slot: 'invoiceNumber' },
  { field: 'invoiceType', title: 'Invoice Type', slot: 'invoiceType' },
  { field: 'userId', title: 'Delivered By', slot: 'userId' },
  { field: 'status', title: 'Status', slot: 'status' },
  { field: 'createdOn', title: 'Date', slot: 'createdOn' },
  { field: 'distance', title: 'Distance', slot: 'distance' },
  { field: 'timeTaken', title: 'Time Taken', slot: 'timeTaken' },
  { field: 'action', title: 'Action', slot: 'action' }
];


  constructor(
    public fb: FormBuilder,
    private service: PostAuthService,
    private route: ActivatedRoute,
    private appService: AppService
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
    this.salesForm = this.fb.group({
      salesorderId: [""],
      purchaseorderId: [""],
      invoiceType: [null, Validators.required],
      costsheetPurchaseOrder: [Object],
      salesorderInvoiceNumber: ["", [Validators.required]],
      salesorderInvoiceNumberView: [""],
      costsheetSupplierInvoiceDate: ["", [Validators.required]],
      costsheetCompanyId: ["", [Validators.required]],
      costsheetCompany: [Object],
      salesorderBranchId: ["", [Validators.required]],
      salesorderBranch: [Object],
    });
    const userRole = JSON.parse(
      atob(atob(localStorage.getItem("userRole") || ""))
    );
    this.userRoleLevel = userRole.roleLevelFlag;
    if (this.userRoleLevel == 5) {
      this.companyId = localStorage.getItem("selectedCompanyId");
      this.branchId = localStorage.getItem("selectedBranchId");
      this.salesForm.patchValue({
        salesorderCompanyId: atob(atob(atob(this.companyId))),
        salesorderBranchId: atob(atob(atob(this.branchId))).toString(),
      });
      this.onCompanyChange(atob(atob(atob(this.companyId))));
      this.onBranchChange(atob(atob(atob(this.branchId))));
    }
  }

  ngOnInit(): void {
    this.userId = atob(atob(atob(localStorage.getItem("userId") || "{}")));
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
    console.log(
      "-------this.salesorderCalendar-------",
      this.salesorderCalendar
    );

    this.invoiceListParams["salesorderStartDate"] = formattedToday;
    this.invoiceListParams["salesorderEndDate"] = formattedToday;
    this.filterDeliveredList();

    this.minDate = today.toISOString().split("T")[0];
    const maxDate = new Date();
    maxDate.setFullYear(today.getFullYear() + 1);
    this.maxDate = maxDate.toISOString().split("T")[0];
    this.route.queryParams.subscribe((params) => {
      this.salesorderId = Number(atob(atob(params["param"])));
    });
    if (this.salesorderId != 0) {
      this.onSalesOrderNumberChange(this.salesorderId);
    }
    this.getAllCompanyList();
      this.searchSubject
        .pipe(
          debounceTime(300),
          switchMap((invoiceNumber) => {
            return this.service.getSalesOrderListByBranchId({
              branchId: this.salesForm.value.salesorderBranchId,
              invoiceNumber,
            });
          })
        )
        .subscribe((rdata: any) => {
          if (rdata.status === "Success") {
            this.customerInvoiceList = rdata.data.map((order: any) => ({
              ...order,
              salesorderId: order.salesorderId,
              salesorderInvoiceNumber: order.salesorderInvoiceNumber,
              customerDisplayName:
                order.salesorderCustomer?.customerType === 1
                  ? order.salesorderCustomer?.customerCompanyName
                  : order.salesorderCustomer?.customerContactName,
            }));
          }
        });

        this.salesForm.get('invoiceType')?.valueChanges.subscribe((type) => {
    this.salesForm.patchValue({ salesorderInvoiceNumberView: '' });

    if (type === 1) {
      this.customerInvoiceList = [];
    }
  });
  }

  onCompanyChange($event: any) {
    this.selectedCustomer = null;
    this.salesForm.patchValue({
      salesorderBranchId: "",
      salesorderBranch: "",
      salesorderType: "",
    });
    this.customerList = [];
    this.branchList = [];
    const selectedCompany = this.companyList.find(
      (comp) => comp.companyId === $event
    );
    this.companyId = $event;
    this.salesForm.patchValue({ salesorderCompany: selectedCompany });
    this.service
      .getBranchListByCompany({ companyId: $event })
      .subscribe((rData) => {
        if (rData.status == "Success") {
          this.branchList = rData.data;
          // this.service
          //   .sales_margin_list_by_companyId({ companyId: $event })
          //   .subscribe((rData: any) => {
          //     if (rData.status == "Success") {
          //       this.salesMargin =
          //         rData.data.salesMargin !== null
          //           ? rData.data.salesMargin / 100
          //           : 0;
          //     }
          //   });
        }
      });
  }

  onBranchChange($event: any) {
    const selectedBranch = this.branchList.find(
      (branch) => branch.branchId === $event
    );
    this.salesForm.patchValue({
      salesorderBranchId: $event,
      salesorderBranch: selectedBranch?.branchName || "All Branches",
    });
    this.branchId = $event;
    //this.getDatasForPurchase(this.companyId);
  }

  onSalesOrderNumberChange($event: any): void {

    if (this.salesForm.get('invoiceType')?.value === 1) {
      return;
    }

    const selectedItemID = $event;
    if (selectedItemID) {
      this.service
        .getAllSalesDetailsById({ salesorderId: selectedItemID })
        .subscribe((rData: any) => {
          if (rData.status === "Success") {
            const orderData = rData.data;
            const customer = orderData.salesorderCustomer;

            // Set Customer Name (Company Name or Contact Name based on customerType)
            this.customername =
              customer?.customerType === 1
                ? customer?.customerCompanyName
                : customer?.customerContactName;

            // Set Total Invoice Amount = Total + VAT - Discount
            const invoiceTotalAmount = (
              orderData.salesorderTotal +
              orderData.salesorderVAT -
              (orderData.salesorderDiscount || 0)
            ).toFixed(2);

            this.totalInvoiceAmount = invoiceTotalAmount;

            // Set Invoice Number and Date
            this.invoiceNumber = orderData.salesorderInvoiceNumber;
            this.invoiceDate = orderData.salesorderCreatedOn;

            // Optional: Patch to form if needed
            this.salesForm.patchValue({
              salesorderId: orderData.salesorderId,
              salesorderInvoiceNumber: orderData.salesorderInvoiceNumber,
              salesorderCustomerId: customer?.customerId,
              salesorderCustomer: customer,
            });
          }
        });
    }
  }

  onItemChange($event: any): void {
    const InvoiceNumber = $event.target.value;
    if (this.previousValues !== InvoiceNumber) {
      this.previousValues = InvoiceNumber;
      this.searchSubject.next(InvoiceNumber);
    }
  }

  getAllCompanyList() {
    this.service.get_organization_details().subscribe((rData: any) => {
      if (rData.status == "Success") {
        this.companyList = rData.data.organisationCompanys;
      }
    });
  }

  // getDatasForPurchase(companyId: any) {
  //   this.service
  //     .getDatasForPurchase({ company_id: companyId })
  //     .subscribe((rData: any) => {
  //       if (rData.status == "Success") {
  //         this.pricestandardData = rData.data.pricestandardData;
  //       }
  //     });
  // }
  DateFilter(event: any, type = false) {
    const value = !type ? event.target.value : event;
    const [startDate, endDate] = value
      .split("to")
      .map((date: string) => date.trim());
    if (startDate && endDate) {
      this.invoiceListParams["salesorderStartDate"] = startDate;
      this.invoiceListParams["salesorderEndDate"] = endDate;
    } else if (startDate) {
      this.invoiceListParams["salesorderStartDate"] = startDate;
      this.invoiceListParams["salesorderEndDate"] = startDate;
    }
    this.filterDeliveredList();
  }
  formatDate(date: Date): string {
    return date.toISOString().split("T")[0]; // 'YYYY-MM-DD'
  }


  markAsDeliveryStatus(status: number, invoice?: any): void {
    console.log(
      "invoice?.salesorderBranch?.branchId:",
      invoice?.salesorderBranch?.branchId
    );
    console.log("invoice?.branchId:", invoice?.branchId);
    console.log(
      "form branchId:",
      this.salesForm.get("salesorderBranchId")?.value
    );

    const invoiceNumber =
      invoice?.invoiceNumber ??
      invoice?.salesorderInvoiceNumber ??
      this.salesForm.get("salesorderInvoiceNumber")?.value;
    const invoiceType =
      invoice?.invoiceType ?? this.salesForm.get("invoiceType")?.value;
    const branchId =
      invoice?.salesorderBranch?.branchId ??
      invoice?.branchId ??
      this.salesForm.get("salesorderBranchId")?.value;

    if (
      !invoiceNumber ||
      !this.userId ||
      invoiceType === null ||
      invoiceType === undefined
    ) {
      this.appService.createToast(
        "Invoice number and type are required",
        "warning"
      );
      return;
    }

    const actionText = status === 0 ? "pick up" : "deliver";
    Swal.fire({
      title: "Are you sure?",
      text: `Do you want to mark invoice "${invoiceNumber}" as ${actionText}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: `Yes, ${actionText} it`,
      cancelButtonText: "Cancel",
    }).then((result) => {
      if (result.isConfirmed) {
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            (position) => {
              const lat = position.coords.latitude;
              const lng = position.coords.longitude;
              const locationString = `${lat},${lng}`;

              const payload: any = {
                salesorderInvoiceNumber: invoiceNumber,
                deliveredBy: this.userId,
                invoiceType: invoiceType,
                salesorderBranch: { branchId },
                status,
              };

              if (status === 0) {
                payload.pickupLocation = locationString;
              } else if (status === 1) {
                payload.dropoffLocation = locationString;
              }

              this.service.sendDeliveryById(payload).subscribe({
                next: (rData: any) => {
                  if (rData.status === "Success") {
                    const msg =
                      status === 0
                        ? "Marked as Picked Up"
                        : "Marked as Delivered";
                    this.appService.createToast(msg, "success");

                    if (status === 0) {
                      // Add picked-up invoice to the table
                      this.deliveredList.push({
                        invoiceNumber,
                        invoiceType,
                        userId: this.userId,
                        status,
                        branchId,
                        createdOn: new Date(),
                        disableDeliver: false,
                      });
                      this.filterDeliveredList();
                      console.log("Pushed to deliveredList:", {
                        invoiceNumber,
                        invoiceType,
                        userId: this.userId,
                        status,
                        branchId,
                        createdOn: new Date(),
                        disableDeliver: false,
                      });
                    } else if (status === 1 && invoice) {
                      // Disable Deliver button for this invoice
                      invoice.disableDeliver = true;
                      this.filterDeliveredList();
                    }

                    // Clear form only for pickup
                    if (!invoice) {
                      this.salesForm.reset();
                      this.customername = "";
                      this.invoiceNumber = "";
                      this.invoiceDate = "";
                      this.totalInvoiceAmount = "";
                    }
                  } else {
                    this.appService.createToast("Update failed", "error");
                  }
                },
                error: (error) => {
                  if (error.status === 409) {
                    const rawMsg =
                      error.error?.errMessage ||
                      "This invoice is already marked";
                    const msg = rawMsg.split(" (")[0];
                    this.appService.createToast(msg, "warning");
                  } else {
                    this.appService.createToast(
                      "Server error while updating",
                      "error"
                    );
                  }
                },
              });
            },
            () => {
              this.appService.createToast("Location access denied", "error");
            }
          );
        } else {
          this.appService.createToast("Geolocation not supported", "error");
        }
      }
    });
  }

  filterDeliveredList() {
    this.itemsLoad = true;
    const params = {
      salesorderStartDate: this.invoiceListParams["salesorderStartDate"],
      salesorderEndDate: this.invoiceListParams["salesorderEndDate"],
      userId: this.userId,
      page: this.page || 1,
      size: this.size
    };
    console.log("-----paams------", params);

    this.service.getDeliveredInvoices(params).subscribe((res: any) => {
      this.deliveredList = (res.data.items || []).map((item: any) => ({
        ...item.invoice,
        username: item.username,
        disableDeliver: item.invoice.status === 1,
      }));
      this.totalItems = res.data.totalElements;
      this.itemsLoad = false;

    });
  }
onPageChange(event: any) {
  console.log("Page change event:", event);
  if (event.current_page === this.page && event.pagesize === this.size) return;
  this.page = event.current_page;
  this.size = event.pagesize || this.size;
  this.filterDeliveredList();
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
    const [lat2, lon2] = dropoff.split(",").map(Number);

    const km = this.getDistanceKm(lat1, lon1, lat2, lon2);
    return `${km.toFixed(2)} km`;
  }

  calculateTimeTaken(pickupTime: string | Date, dropoffTime: string | Date): string {
  const start = new Date(pickupTime).getTime();
  const end = new Date(dropoffTime).getTime();
  const diffMs = end - start;

  if (diffMs < 0) return "Invalid time range";

  console.log('pickup:', pickupTime, new Date(pickupTime));
console.log('dropoff:', dropoffTime, new Date(dropoffTime));
console.log('diffMs:', diffMs);


  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  const diffSeconds = Math.floor((diffMs % (1000 * 60)) / 1000);

  return `${diffHours}h ${diffMinutes}m ${diffSeconds}s`;
}

}
