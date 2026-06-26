import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { PostAuthService } from 'src/app/service/post-auth.service';
import { environment } from 'src/environments/environment';
import Swal from 'sweetalert2';
import * as CryptoJS from 'crypto-js';
import { AppService } from 'src/app/service/app.service';
import { Subject, debounceTime, switchMap } from 'rxjs';

@Component({
    selector: 'app-supplier-list',
    templateUrl: './supplier-list.component.html',
    styleUrls: ['./supplier-list.component.css'],
})
export class SupplierListComponent implements OnInit {

    itemsLoad: boolean = true;
    filteredList: any[] = [];
    supplierList: any[] = [];
    searchVendor = new Subject<string>();
    companyList: any;
    userRoleLevel: number = 1;
    pricestandardData: any;
    totalRows: number = 0;
    selectedCompanyId: string = '0';
    selectedBranchId: string = '0';
    previousValues: { [key: number]: string } = {};
    filteredvendListParams = {
        'companyId': '',
        'vendorId': '',
        'vendorCode': '',
        'vendorName': '',
        'creditType': '',
        'status': '',
        'page': 1,
        'size': 20
    }

    cols: any[] = [
        { field: 'Vendor_Code', title: 'Code #' },
        { field: 'Vendor_Name', title: 'Vendor Name', },
        { field: 'Contact_Number', title: 'Contact Number' },
        { field: 'Vendor_Address', title: 'Address', },
        { field: 'Vendor_Country', title: 'Country' },
        { field: 'supplier_credit_limit', title: 'Credit Limit' },
        { field: 'supplier_credit_utliation', title: 'Credit Utilization' },
        { field: 'supplier_credit_balance', title: 'Credit Balance' },
        { field: 'Status', title: 'Active/Inactive', template: 'supplierstatusFlag' },
        { field: 'suppliercreditType', title: 'Credit/Cash', },
    ];

    constructor(
        private router: Router,
        private service: PostAuthService,
        public appService: AppService,
    ) {
        const userRole = JSON.parse(atob(atob(localStorage.getItem('userRole') || '')));
        this.userRoleLevel = userRole.roleLevelFlag;
        if (this.userRoleLevel == 5) {
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.selectedBranchId = atob(atob(atob(localStorage.getItem('selectedBranchId') || '')));
            this.filteredvendListParams.companyId = this.selectedCompanyId;
            this.getAllSupplierList();
        } else if (this.userRoleLevel == 1 || this.userRoleLevel == 4) {
            this.companyList = JSON.parse(atob(atob(localStorage.getItem("userCompanies") || '')));
            this.companyList = this.companyList.map((element: any) => {
                return {
                    companyId: element.userCompanyMasterId?.companyId.toString(),
                    companyName: element.userCompanyMasterId?.companyName
                };
            });
            this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
            this.filteredvendListParams.companyId = this.selectedCompanyId.toString();
            this.getAllSupplierList();
        } else {
            this.getAllCompanyList();
            this.getAllSupplierList();
        }
    }

    hasPermission(featureId: number, action: string): boolean {
        if (this.userRoleLevel === 1) {
            return true;
        }
        const userPermissions = JSON.parse(localStorage.getItem('userPermissions') || '{}');
        if (!userPermissions[featureId]) return false;
        return userPermissions[featureId][action] === true;
    }

    ngOnInit(): void {
        const userRoleRaw = localStorage.getItem('userRole') || '';
        let userRole: any = {};
        try {
            userRole = JSON.parse(atob(atob(userRoleRaw)));
            this.userRoleLevel = userRole.roleLevelFlag;
        } catch (e) {
            this.userRoleLevel = 0;
        }
        const canEdit = this.hasPermission(29, 'featureEditFlag');
        const canDelete = this.hasPermission(29, 'featureRemoveFlag');
        if (canEdit || canDelete) {
            this.cols.push({
                field: 'action',
                title: 'Action',
                sort: false,
                headerClass: 'justify-center'
            });
        }
        this.searchVendor
            .pipe(
                debounceTime(300),
                switchMap((searchText) => {
                    // this.filteredvendListParams.vendorName = searchText || '';
                    // always request all suppliers with large size
                    return this.service.GetsupplierListBycode({
                        ...this.filteredvendListParams,
                        page: 1,
                        size: 9999
                    });
                })
            )
            .subscribe((rData: any) => {
                if (rData.status === "Success") {
                    this.totalRows = rData.data.totalElements;
                    this.supplierList =this.filteredList = rData.data.content.map((supplier: any) => {
                        const creditReached = supplier.supplierIscreditallowed ?
                            (supplier.supplierCreditLReached != null ?
                                (Number(supplier.supplierCreditLimit) - Number(supplier.supplierCreditLReached)).toFixed(2)
                                : (supplier.supplierCreditLimit).toFixed(2))
                            : 0;
                        const primaryAddress = supplier.supplierAddress.find(
                            (address: any) => address.supplierAddressPrimary === "1"
                        );
                        return {
                            ...supplier,
                            Vendor_Code: "VEN " + supplier.supplierId,
                            Vendor_Name: this.toCamelCase(supplier.supplierDisplayName),
                            Contact_Number: `${supplier.supplierCountryCode} ${supplier.supplierContactNumber}`,
                            Company_Name: this.toCamelCase(supplier.supplierCompany.companyName),
                            Company_Email: supplier.supplierEmail ? supplier.supplierEmail : '-',
                            supplier_credit_limit: supplier.supplierIscreditallowed ? supplier.supplierCreditLimit : '-',
                            supplier_credit_utliation: supplier.supplierIscreditallowed ? supplier.supplierCreditLReached : '-',
                            supplier_credit_balance: supplier.supplierIscreditallowed
                                ? this.formatPrice(
                                    creditReached,
                                    this.pricestandardData?.priceStandardName || '',
                                    false
                                )
                                : " - ",
                            Vendor_Address: primaryAddress && primaryAddress.supplierAddressDetails
                                ? this.toCamelCase(primaryAddress.supplierAddressDetails)
                                : "-",
                            Vendor_Country: primaryAddress && primaryAddress.supplierAddressCity
                                ? this.toCamelCase(primaryAddress.supplierAddressCity.cityState.stateCountry.countryName)
                                : "-",
                            Status: supplier.supplierstatusFlag,
                            suppliercreditType: supplier.supplierIscreditallowed === true,
                        };
                    });
                } else {
                    this.appService.createToast('Some error occurred, please try again', 'danger');
                }
                this.itemsLoad = false;
            });
    }
  onItemChange($event: any): void {
    const vendorCode = $event.target.value.replace(/\D/g, '');;
    console.log("------vendorCode-----",vendorCode);
    console.log("------previousValues-----",this.previousValues);
    if (this.previousValues !== vendorCode) {
       if(vendorCode!=""){
        this.previousValues = vendorCode;
       this.filteredvendListParams.vendorId = vendorCode;
      this.searchVendor.next(vendorCode);
       }else{
        this.getAllSupplierList();
       }
    }
  }
    formatPrice(value: number, format: string, noCommas: boolean = false): string {
        const truncatedValue = Math.round(value * 100) / 100;
        if (noCommas) {
            return truncatedValue.toFixed(2);
        }
        switch (format) {
            case 'UAE':
                return new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(truncatedValue);
            case 'IND':
                return this.formatIndianNumber(truncatedValue);
            default:
                return truncatedValue.toFixed(2);
        }
    }

    private formatIndianNumber(value: number): string {
        const parts = value.toString().split('.');
        let integerPart = parts[0];
        const decimalPart = parts[1] ? `.${parts[1]}` : '';
        const lastThree = integerPart.substring(integerPart.length - 3);
        const otherNumbers = integerPart.substring(0, integerPart.length - 3);
        const formattedNumber =
            otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + lastThree;
        return formattedNumber + decimalPart;
    }

    toCamelCase(value: string): string {
        return value
            .toLowerCase()
            .split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    }

    capitalize(text: string) {
        return text
            .replace('_', ' ')
            .replace('-', ' ')
            .toLowerCase()
            .split(' ')
            .map((s: string) => s.charAt(0).toUpperCase() + s.substring(1))
            .join(' ');
    }

    formatDate(date: any) {
        if (date) {
            const dt = new Date(date);
            const month = dt.getMonth() + 1 < 10 ? '0' + (dt.getMonth() + 1) : dt.getMonth() + 1;
            const day = dt.getDate() < 10 ? '0' + dt.getDate() : dt.getDate();
            return day + '/' + month + '/' + dt.getFullYear();
        }
        return '';
    }

    changeServer(data: any) {
        this.filteredvendListParams.page = data.current_page;
        this.filteredvendListParams.size = data.pagesize;
        this.getAllSupplierList();
    }

    getAllCompanyList() {
        this.service.getCompanyList().subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.companyList = rData.data;
                if (this.userRoleLevel == 5) {
                    this.filteredvendListParams.companyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
                } else {
                    this.filteredvendListParams.companyId = this.companyList[0].companyId;
                }
                this.getAllSupplierList();
            }
        });
    }

    getAllSupplierList() {
        this.itemsLoad = true;
        this.service.supplier_list(this.filteredvendListParams).subscribe((rData: any) => {
            if (rData.status == "Success") {
                this.totalRows = rData.data.totalElements;
                this.supplierList = rData.data.content.map((supplier: any) => {
                    const creditReached = supplier.supplierIscreditallowed ?
                        (supplier.supplierCreditLReached != null ?
                            (Number(supplier.supplierCreditLimit) - Number(supplier.supplierCreditLReached)).toFixed(2)
                            : (supplier.supplierCreditLimit).toFixed(2))
                        : 0
                    const primaryAddress = supplier.supplierAddress.find((address: any) => address.supplierAddressPrimary === "1");
                    return {
                        ...supplier,
                        Vendor_Code: "VEN " + supplier.supplierId,
                        Vendor_Name: this.toCamelCase(supplier.supplierDisplayName),
                        Contact_Number: `${supplier.supplierCountryCode} ${supplier.supplierContactNumber}`,
                        Company_Name: this.toCamelCase(supplier.supplierCompany.companyName),
                        Company_Email: supplier.supplierEmail ? supplier.supplierEmail : '-',
                        supplier_credit_limit: supplier.supplierIscreditallowed ? supplier.supplierCreditLimit : '-',
                        supplier_credit_utliation: supplier.supplierIscreditallowed ? supplier.supplierCreditLReached : '-',
                        supplier_credit_balance: supplier.supplierIscreditallowed
                            ? this.formatPrice(
                                creditReached,
                                this.pricestandardData?.priceStandardName || '',
                                false
                            )
                            : " - ",
                        Vendor_Address: primaryAddress && primaryAddress.supplierAddressDetails
                            ? this.toCamelCase(primaryAddress.supplierAddressDetails)
                            : "-",
                        Vendor_Country: primaryAddress && primaryAddress.supplierAddressCity
                            ? this.toCamelCase(primaryAddress.supplierAddressCity.cityState.stateCountry.countryName)
                            : "-",
                        Status: supplier.supplierstatusFlag,
                        suppliercreditType: supplier.supplierIscreditallowed === true,
                    };
                });
                this.filteredList = [...this.supplierList];
                this.itemsLoad = false;
            } else {
                this.appService.createToast('Some error occurred, please try again', 'danger');
                this.itemsLoad = false;
            }
        });
    }

    onSupplierChange(vendorId: any) {
        this.filteredvendListParams.vendorId = vendorId ? vendorId : null;
        this.getAllSupplierList();
    }

    filterVendorByCompany() {
        if (this.filteredvendListParams.companyId) {
            this.filteredList = this.supplierList.filter(supplier =>
                supplier.supplierCompany.companyId === this.filteredvendListParams.companyId
            );
        } else {
            this.filteredList = [...this.supplierList];
        }
    }

    exportTable(type: string) {
        let columns: any = this.cols.map((d: { field: any }) => {
            return d.field;
        });
        let records = this.supplierList;
        let filename = 'Vendor List';
        let newVariable: any;
        newVariable = window.navigator;
        if (type == 'csv') {
            let coldelimiter = ';';
            let linedelimiter = '\n';
            let result = columns
                .map((d: any) => {
                    return this.capitalize(d);
                })
                .join(coldelimiter);
            result += linedelimiter;
            records.map((item: { [x: string]: any }) => {
                columns.map((d: any, index: number) => {
                    if (index > 0) {
                        result += coldelimiter;
                    }
                    let val = item[d] ? item[d] : '';
                    result += val;
                });
                result += linedelimiter;
            });
            if (result == null) return;
            if (!result.match(/^data:text\/csv/i) && !newVariable.msSaveOrOpenBlob) {
                var data = 'data:application/csv;charset=utf-8,' + encodeURIComponent(result);
                var link = document.createElement('a');
                link.setAttribute('href', data);
                link.setAttribute('download', filename + '.csv');
                link.click();
            } else {
                var blob = new Blob([result]);
                if (newVariable.msSaveOrOpenBlob) {
                    newVariable.msSaveBlob(blob, filename + '.csv');
                }
            }
        } else if (type == 'print') {
            var rowhtml = '<p>' + filename + '</p>';
            rowhtml +=
                '<table style="width: 100%; " cellpadding="0" cellcpacing="0"><thead><tr style="color: #515365; background: #eff5ff; -webkit-print-color-adjust: exact; print-color-adjust: exact; "> ';
            columns.map((d: any) => {
                rowhtml += '<th>' + this.capitalize(d) + '</th>';
            });
            rowhtml += '</tr></thead>';
            rowhtml += '<tbody>';
            records.map((item: { [x: string]: any }) => {
                rowhtml += '<tr>';
                columns.map((d: any) => {
                    let val = item[d] ? item[d] : '';
                    rowhtml += '<td>' + val + '</td>';
                });
                rowhtml += '</tr>';
            });
            rowhtml +=
                '<style>body {font-family:Arial; color:#495057;}p{text-align:center;font-size:18px;font-weight:bold;margin:15px;}table{ border-collapse: collapse; border-spacing: 0; }th,td{font-size:12px;text-align:left;padding: 4px;}th{padding:8px 4px;}tr:nth-child(2n-1){background:#f7f7f7; }</style>';
            rowhtml += '</tbody></table>';
            var winPrint: any = window.open('', '', 'left=0,top=0,width=1000,height=600,toolbar=0,scrollbars=0,status=0');
            winPrint.document.write('<title>Print</title>' + rowhtml);
            winPrint.document.close();
            winPrint.focus();
            winPrint.print();
        }
    }

    deleteSupplier(supplier: any) {
        console.log(supplier);
        Swal.fire({
            icon: 'warning',
            title: 'Delete Vendor ?',
            text: "You won't be able to revert this!",
            showCancelButton: true,
            confirmButtonText: 'DELETE',
            cancelButtonText: 'CANCEL',
            reverseButtons: true,
            padding: '2em',
            customClass: {
                popup: 'sweet-alert-popup',
            }
        }).then((result) => {
            if (result.value) {
                this.service.supplier_delete({ "supplierId": supplier.supplierId }).subscribe((rData: any) => {
                    console.log(rData);
                    if (rData.status == 'Success') {
                        this.getAllSupplierList();
                        this.appService.createToast('Vendor deleted.', 'success');
                    }
                });
            }
        });
    }

    navigateToSupplierCreate() {
        this.router.navigate(['/access-module/purchase/supplier-create']);
    }

    navigateToSupplierEdit(supplier: any) {
        const encryptedSupplierId = CryptoJS.AES.encrypt(String(supplier.supplierId), environment.secret_key).toString();
        this.router.navigate(['/access-module/purchase/supplier-edit/0'], { queryParams: { supplierId: encryptedSupplierId } });
    }
}
