import { Component, OnInit } from '@angular/core';
import { AppService } from 'src/app/service/app.service';
import { PostAuthService } from 'src/app/service/post-auth.service';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { debounceTime, Subject, switchMap } from 'rxjs';
import { FormBuilder, FormGroup } from '@angular/forms';
import { FlatpickrOptions } from 'ng2-flatpickr';
import * as XLSX from 'xlsx';
interface PurchaseDetail {
    costsheet_id: string;
    costsheet_supplier: string;
    purchase_date: string;
    purchase_price: string;
    purchase_quantity: string;
    salesman_name: string;
    supplierDisplayName?: string; // Added to support supplierDisplayName
}

interface CompanyGroup {
    company_id: number;
    company_name: string;
    purchases: PurchaseDetail[];
    unit_cost: number;
}
interface CardSummary {
    count: number;
    qty: number;
    value: number;
    negativeValue:  number;
    negativeQty:  number;
    negativePercentage: number;
}
// export interface ClassSummary {
// negativePercentage: string|number;
// negativeValue: any;
//   key: string;
//   label: string;

//   count: number;

//   totalPurchasedQty: number;
//   totalSoldQty: number;
//   remainingQty: number;

//   totalValue: number;      // SOLD
//   remainingValue: number;  // UNSOLD
// }
export interface ClassSummary {
    key: string;
    label: string;
    count: number;
    totalPurchasedQty: number;
    totalValue: number;
    remainingQty: number;
    remainingValue: number;
    negativeValue?: number;
    negativeQty?: number;
    negativePercentage?: number;
}
interface GroupedItem {
    im_id: number;
    im_number: string;
    im_name: string;
    brand_name: string;
    unit_name: string;
    attributes: string;
    im_co_id: CompanyGroup[];
    sold_by_last_purchaser: number;
    sold_by_others: number;
    first_sale: string;
    stock_qty: number;
    total_purchase: number;
    stock_before_purchase: number;
    stock_after_purchase: number;
    netsale_before_purchase: number;
    netsale_after_purchase: number;
    unit_cost: number;
}
interface ClassInfo {
    icon: string;
    label: string;
    color: string;
}
type ColorBucket = 'GREEN' | 'YELLOW' | 'ORANGE' | 'RED';
@Component({
    selector: 'app-item-history-report',
    templateUrl: './item-history-report.component.html',
    styleUrls: ['./item-history-report.component.css'],
})
export class ItemHistoryReportComponent {
    partNumbers: string = '';
    groupedItems: GroupedItem[] = [];
    companyList: any[] = [];
    itemList: any[] = [];
    supplierList: any[] = [];
    loadFlag: boolean = false;
    isExporting: boolean = false;
    activeTab: 'INVOICE' | 'PART' | 'DATE_RANGE' = 'INVOICE';
    defaultFilterDate: any;
    rangeCalendar: FlatpickrOptions;
    defaultDate: any = '';
    rangeCalendarform!: FormGroup;
    brandList: any[] = [];
    typeList: any[] = [];
    selectedCompanyId: any;
    selectedBrand: any;
    selectedType: any;
    invoiceNumber: any;
    previousValues: { [key: number]: string } = {};
    searchSubject = new Subject<string>();
    supplierInvoiceList: any[] = [];
    selectedCostSheet: any;
    startDate = '';
    endDate = '';
    sortColumn: string = '';
    sortDirection: 'asc' | 'desc' = 'asc';
    total_sale_value:any;
    total_unsold_value:any;
    saleSummary = {
        r0_20: 0,
        r20_40: 0,
        r40_60: 0,
        r60_80: 0,
        r80_100: 0,
    };
    saleCardSummary: { [key: string]: CardSummary } = {};
    totalPurchasedQty: any;
    totalSalesQty: any;
    cardSummary = {
        itemCount: 0,
        totalQty: 0,
        totalValue: 0,
        negativeValue: 0,
        negativeQty: 0,
        negativePercentage:0
    };
    classSummary: any[] = [];
    selectedClass: string | null = null;
    filteredItemList: any[] = [];
    selectedColor: string | null = null;
    activeRange: { min: number; max: number } | null = null;

    constructor(private service: PostAuthService, public appService: AppService, public fb: FormBuilder) {
        const today = new Date();
        const formatDate = (date: Date): string => {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        };
        const todayFormatted = formatDate(today);
        this.defaultDate = [todayFormatted, todayFormatted];
        this.defaultFilterDate = `${todayFormatted} to ${todayFormatted}`;
        this.rangeCalendar = {
            defaultDate: this.defaultDate,
            dateFormat: 'Y-m-d',
            mode: 'range',
            position: 'auto left',
            maxDate: new Date(),
        };
        this.rangeCalendarform = this.fb.group({
            date3: [this.defaultDate],
        });
        this.DateFilter(`${todayFormatted} to ${todayFormatted}`, true);
    }

    ngOnInit(): void {
        this.selectedCompanyId = atob(atob(atob(localStorage.getItem('selectedCompanyId') || '{}')));
        this.service.getCompanyList().subscribe({
            next: (rData: any) => {
                if (rData.status === 'Success') {
                    this.companyList = rData.data;
                }
            },
            error: (err) => {
                this.appService.createToast('Failed to load company list', 'error');
            },
        });

        this.service.getAllSupplierForReport().subscribe({
            next: (rData: any) => {
                if (rData.status === 'Success') {
                    this.supplierList = rData.data;
                }
            },
            error: (err) => {
                this.appService.createToast('Failed to load supplier list', 'error');
            },
        });
        this.getAllBrandList();
        console.log('-----------companyId----------');
        this.searchSubject
            .pipe(
                debounceTime(300),
                switchMap((invoiceNumber) => {
                    return this.service.getCostsheetListBycompanyId({
                        companyId: this.selectedCompanyId,
                        invoiceNumber,
                    });
                })
            )
            .subscribe((rdata: any) => {
                if (rdata.status === 'Success') {
                    this.supplierInvoiceList = rdata.data.map((sheet: any) => {
                        return {
                            ...sheet,
                            costsheetId: sheet.costsheetId,
                            costsheetSupplierInvoiceNumber: sheet.costsheetSupplierInvoiceNumber,
                            supplierDisplayName: sheet.costsheetPurchaseOrder.purchaseorderSupplier.supplierDisplayName,
                        };
                    });
                }
            });
    }

    DateFilter(event: any, type = false) {
        const value = !type ? event.target.value : event;
        const [startDateStr, endDateStr] = value.split('to').map((date: string) => date.trim());
        if (startDateStr && endDateStr) {
            let startDate = new Date(startDateStr);
            startDate.setDate(startDate.getDate());
            const adjustedStartDate = startDate.toISOString().split('T')[0];
            this.startDate = adjustedStartDate;
            this.endDate = endDateStr;
        } else if (startDateStr) {
            let startDate = new Date(startDateStr);
            startDate.setDate(startDate.getDate());
            const adjustedStartDate = startDate.toISOString().split('T')[0];
            this.startDate = adjustedStartDate;
            this.endDate = startDateStr;
        }
    }
    getAllBrandList() {
        this.service.brand_listBycompanyId({ companyId: this.selectedCompanyId }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.brandList = rData.data;
            }
        });
        this.service.get_attribute_details({ attributeId: 1 }).subscribe((rData: any) => {
            if (rData.status == 'Success') {
                this.typeList = rData.data?.attributeValueItems;
                this.typeList = rData.data?.attributeValueItems.map((element: any) => {
                    return {
                        itemTypeName: element.attributevalueContent,
                    };
                });
            }
        });
    }

    onPaste(event: ClipboardEvent) {
        const clipboardData = event.clipboardData;
        if (clipboardData) {
            event.preventDefault();
            const clipboardText = clipboardData.getData('text') || '';
            const lines = clipboardText.split('\n').filter((line) => line.trim() !== '');
            const numbers = lines.map((line) => line.trim());
            this.partNumbers = numbers.join(', ');
        }
    }

    getItemDetails() {
        console.log('Part numbers:', this.invoiceNumber);
        this.filteredItemList = this.itemList = [];
        if (this.activeTab === 'INVOICE') {
            if (!this.invoiceNumber) {
                this.appService.createToast('Please enter Invoice Number', 'error');
                return;
            }

            this.groupedItems = [];
            this.loadFlag = true;
            this.service.getPartInsightsByInvoiceNumber({ companyId: this.selectedCompanyId, invoiceId: this.invoiceNumber }).subscribe({
                next: (rData) => {
                    if (rData.status === 'Success' && rData.data) {
                        this.itemList = rData.data;
                        this.filteredItemList = [...this.itemList];
                        this.loadFlag = false;

                        this.calculateSaleSummary();
                        this.calculateCardSummary(this.filteredItemList);
                        this.calculateSaleCardSummaries();
                        this.buildClassSummary();
                        const totals = this.itemList.reduce(
                            (acc, item) => {
                                const purchased = Number(item.total_purchase ?? 0);
                                let sold = Number(item.netsale_after_purchase ?? 0);

                                // ⭐ Clamp sales to purchased
                                if (sold > purchased) {
                                    sold = purchased;
                                }

                                acc.totalPurchased += purchased;
                                acc.totalSold += sold;
                                this.total_sale_value+=sold*(item.unit_cost);
                                this.total_unsold_value+=sold*(item.unit_cost);
                                return acc;
                            },
                            { totalPurchased: 0, totalSold: 0 }
                        );

                        this.totalPurchasedQty = totals.totalPurchased;
                        this.totalSalesQty = totals.totalSold;
                        const rawData = rData.data;
                        const grouped: GroupedItem[] = [];
                        this.selectedCostSheet = rData.data[0]?.csheetDetails;
                        rawData.forEach((item: any) => {
                            const existingGroup = grouped.find(
                                (g) =>
                                    g.im_number === item.im_number &&
                                    g.brand_name === item.brand_name &&
                                    g.unit_name === item.unit_name &&
                                    g.attributes === item.attributes
                            );

                            if (existingGroup) {
                                const companyExists = existingGroup.im_co_id.find((c) => c.company_id === item.im_co_id);
                                if (companyExists) {
                                    const updatedPurchases = item.purchaseDetails.map((purchase: any) => {
                                        const supplier = this.supplierList.find((s: any) => s.supplierId === purchase.costsheet_supplier);
                                        return {
                                            ...purchase,
                                            supplierDisplayName: supplier ? supplier.supplierDisplayName : 'Unknown Supplier',
                                        };
                                    });
                                    companyExists.purchases.push(...updatedPurchases);
                                } else {
                                    const company = this.companyList.find((c: any) => c.companyId === item.im_co_id);
                                    const updatedPurchases = item.purchaseDetails.map((purchase: any) => {
                                        const supplier = this.supplierList.find((s: any) => s.supplierId === purchase.costsheet_supplier);
                                        return {
                                            ...purchase,
                                            supplierDisplayName: supplier ? supplier.supplierDisplayName : 'Unknown Supplier',
                                        };
                                    });
                                    existingGroup.im_co_id.push({
                                        company_id: item.im_co_id,
                                        company_name: company ? company.companyName || 'Nil' : 'Nil',
                                        purchases: updatedPurchases,
                                        unit_cost: item.unit_cost || 0,
                                    });
                                }
                            } else {
                                const company = this.companyList.find((c: any) => c.companyId === item.im_co_id);
                                const updatedPurchases = item.purchaseDetails.map((purchase: any) => {
                                    const supplier = this.supplierList.find((s: any) => s.supplierId === purchase.costsheet_supplier);
                                    return {
                                        ...purchase,
                                        supplierDisplayName: supplier ? supplier.supplierDisplayName : 'Unknown Supplier',
                                    };
                                });
                                if(item.stock_after_purchase<0){
                                    console.log("--item.im_number----",item.im_number);
                                    console.log("--item.stock_after_purchase----",item.stock_after_purchase);
                                }
                                grouped.push({
                                    im_id: item.im_id,
                                    im_number: item.im_number,
                                    im_name: item.im_name,
                                    brand_name: item.brand_name,
                                    unit_name: item.unit_name,
                                    attributes: item.attributes,
                                    sold_by_last_purchaser: item.salesDetails[0]?.sold_by_last_purchaser,
                                    sold_by_others: item.salesDetails[0]?.sold_by_others,
                                    first_sale: item.salesDetails[0]?.first_sale_date_after_purchase,
                                    stock_qty: item.salesDetails[0]?.stock_qty,
                                    total_purchase: item.total_purchase,
                                    stock_before_purchase: item.stock_before_purchase,
                                    stock_after_purchase: item.stock_after_purchase,
                                    netsale_before_purchase: item.netsale_before_purchase,
                                    netsale_after_purchase: item.netsale_after_purchase,
                                    unit_cost: item.unit_cost,
                                    im_co_id: [
                                        {
                                            company_id: item.im_co_id,
                                            company_name: company ? company.companyName || 'Nil' : 'Nil',
                                            purchases: updatedPurchases,
                                            unit_cost: item.unit_cost || 0,
                                        },
                                    ],
                                });
                            }
                        });

                        grouped.forEach((g) => {
                            g.im_co_id.forEach((c) => {
                                c.purchases.sort((a, b) => new Date(b.purchase_date).getTime() - new Date(a.purchase_date).getTime());
                            });
                        });

                        this.groupedItems = grouped;
                        this.loadFlag = false;
                    } else {
                        this.loadFlag = false;
                        this.appService.createToast('No data found or invalid response', 'error');
                    }
                },
                error: (err) => {
                    this.loadFlag = false;
                    this.appService.createToast('Failed to fetch item details', 'error');
                },
            });
        } else if (this.activeTab === 'DATE_RANGE') {
            this.loadFlag = true;
            this.groupedItems = [];
            this.service.getPartInsightsByDateRange({ startDate: this.startDate, endDate: this.endDate, companyId: this.selectedCompanyId }).subscribe({
                next: (rData) => {
                    if (rData.status === 'Success' && rData.data) {
                        this.itemList = rData.data;
                        this.filteredItemList = [...this.itemList];
                        this.loadFlag = false;
                        this.calculateSaleSummary();
                        this.calculateCardSummary(this.filteredItemList);
                        this.calculateSaleCardSummaries();
                        this.buildClassSummary();
                        const totals = this.itemList.reduce(
                            (acc, item) => {
                                const purchased = Number(item.total_purchase ?? 0);
                                let sold = Number(item.netsale_after_purchase ?? 0);

                                // ⭐ Clamp sales to purchased
                                if (sold > purchased) {
                                    sold = purchased;
                                }

                                acc.totalPurchased += purchased;
                                acc.totalSold += sold;
                                this.total_sale_value+=sold*(item.unit_cost);
                                this.total_unsold_value+=sold*(item.unit_cost);
                                return acc;
                            },
                            { totalPurchased: 0, totalSold: 0 }
                        );

                        this.totalPurchasedQty = totals.totalPurchased;
                        this.totalSalesQty = totals.totalSold;
                    }
                },
            });
        } else if (this.activeTab === 'PART') {
            if (!this.partNumbers.trim()) {
                this.appService.createToast('Please enter part numbers', 'error');
                return;
            }

            this.groupedItems = [];
            this.loadFlag = true;
            this.service.getPartNumberMovementHistory({ partNumbers: this.partNumbers, companyId: this.selectedCompanyId }).subscribe({
                next: (rData) => {
                    if (rData.status === 'Success' && rData.data) {
                        this.itemList = rData.data;
                        this.filteredItemList = [...this.itemList];
                        this.loadFlag = false;

                        this.calculateSaleSummary();
                        this.calculateCardSummary(this.filteredItemList);
                        this.calculateSaleCardSummaries();
                        this.buildClassSummary();
                        const totals = this.itemList.reduce(
                            (acc, item) => {
                                const purchased = Number(item.total_purchase ?? 0);
                                let sold = Number(item.netsale_after_purchase ?? 0);

                                // ⭐ Clamp sales to purchased
                                if (sold > purchased) {
                                    sold = purchased;
                                }

                                acc.totalPurchased += purchased;
                                acc.totalSold += sold;
                                this.total_sale_value+=sold*(item.unit_cost);
                                this.total_unsold_value+=sold*(item.unit_cost);
                                return acc;
                            },
                            { totalPurchased: 0, totalSold: 0 }
                        );

                        this.totalPurchasedQty = totals.totalPurchased;
                        this.totalSalesQty = totals.totalSold;
                    }
                },
            });
        }
    }

    resetFilter() {
        this.activeRange = null;
        this.filteredItemList = [...this.itemList];
        this.calculateCardSummary(this.filteredItemList);
    }

    // calculateSaleCardSummaries() {
    //     const ranges = [
    //         { key: 'ALL', min: 0, max: 100 },
    //         { key: 'R0_20', min: 0, max: 20 },
    //         { key: 'R20_40', min: 20, max: 40 },
    //         { key: 'R40_60', min: 40, max: 60 },
    //         { key: 'R60_80', min: 60, max: 80 },
    //         { key: 'R80_100', min: 80, max: 101 },
    //     ];
    //     console.log("--------item List-------",this.itemList)
    //     ranges.forEach((range) => {
    //         const items =
    //             range.key === 'ALL'
    //                 ? this.itemList
    //                 : this.itemList.filter((item) => {
    //                       const p = this.getSalePercentage(item);
    //                       return p >= range.min && p < range.max;
    //                   });

    //         this.saleCardSummary[range.key] = {
    //             count: items.length,
    //             qty: items.reduce((s, i) => s + (i.total_purchase || 0), 0),
    //             value: items.reduce((s, i) => s + this.getPurchaseValue(i), 0),
    //         };
    //     });
    //     console.log('---------here-----------------', this.saleCardSummary['ALL']?.value);
    // }
calculateSaleCardSummaries() {
    const ranges = [
        { key: 'ALL', min: 0, max: 100 },
        { key: 'R0_20', min: 0, max: 20 },
        { key: 'R20_40', min: 20, max: 40 },
        { key: 'R40_60', min: 40, max: 60 },
        { key: 'R60_80', min: 60, max: 80 },
        { key: 'R80_100', min: 80, max: 101 },
    ];

    ranges.forEach((range) => {
        const items =
            range.key === 'ALL'
                ? this.itemList
                : this.itemList.filter((item) => {
                      const p = this.getSalePercentage(item);
                      return p >= range.min && p < range.max;
                  });

        // 🔴 NEGATIVE ITEMS INSIDE THIS CLASS
        const negativeItems = items.filter(
            (i) => (i.stock_after_purchase || 0) < 0
        );
        console.log("--negativeItems--",negativeItems)
        const negativeValue = negativeItems.reduce(
            (s, i) => s + this.getPurchasereturnValue(i),
            0
        );

        const totalValue = items.reduce(
            (s, i) => s + this.getPurchaseValue(i),
            0
        );
console.log("--negativeValue--",negativeValue)
        this.saleCardSummary[range.key] = {
            count: items.length,
            qty: items.reduce((s, i) => s + (i.total_purchase || 0), 0),
            value: totalValue,

            // ✅ ADD THIS
            negativeValue: negativeValue,
            negativeQty: negativeItems.reduce(
                (s, i) => s + (i.total_purchase || 0),
                0
            ),
            negativePercentage:
                totalValue > 0 ? (negativeValue / totalValue) * 100 : 0,
        };
       
    });
}
    getRangeSummary(min: number, max: number) {
        const list = this.itemList.filter((item) => {
            const p = this.getSalePercentage(item);
            return p >= min && p <= max;
        });

        let qty = 0;
        let value = 0;

        list.forEach((item) => {
            qty += item.total_purchase || 0;
            value += this.getPurchaseValue(item);
        });

        return {
            count: list.length,
            qty,
            value,
        };
    }

    calculateCardSummary(list: any[]) {
        this.cardSummary = {
            itemCount: list.length,
            totalQty: 0,
            totalValue: 0,
            negativeValue: 0,
        negativeQty: 0,
        negativePercentage:0
        };

        list.forEach((item) => {
            const qty = item.total_purchase || 0;
            this.cardSummary.totalQty += qty;
            this.cardSummary.totalValue += this.getPurchaseValue(item);
        });
    }

    filterByRange(min: number, max: number) {
        this.activeRange = { min, max };

        this.filteredItemList = this.itemList.filter((item) => {
            const p = this.getSalePercentage(item);
            return p >= min && p < max;
        });
    }

    calculateSaleSummary() {
        this.saleSummary = {
            r0_20: 0,
            r20_40: 0,
            r40_60: 0,
            r60_80: 0,
            r80_100: 0,
        };

        this.itemList.forEach((item) => {
            const salePercent = this.getSalePercentage(item);

            if (salePercent <= 20) this.saleSummary.r0_20++;
            else if (salePercent <= 40) this.saleSummary.r20_40++;
            else if (salePercent <= 60) this.saleSummary.r40_60++;
            else if (salePercent <= 80) this.saleSummary.r60_80++;
            else this.saleSummary.r80_100++;
        });
    }
    getSalePercentage(item: any): number {
        const purchase = Number(item.total_purchase || 0);
        const sale = Number(item.netsale_after_purchase || 0);

        if (purchase <= 0) {
            return 0; // force into 0–20
        }

        const pct = (sale / purchase) * 100;

        // HARD SAFETY NET
        if (isNaN(pct) || !isFinite(pct)) {
            return 0;
        }

        return Math.max(0, Math.min(100, pct));
    }

    getPurchaseValue(item: any): number {
        return (item.total_purchase || 0) * (item.unit_price || 0);
    }
    getPurchasereturnValue(item: any): number {
        return (item.stock_after_purchase || 0) * (item.unit_price || 0);
    }
    getTotalPurchaseCount(item: GroupedItem): number {
        return item.im_co_id.reduce((total: number, company: CompanyGroup) => total + company.purchases.length, 0);
    }

    getItemsByBrandAndType() {
        console.log('---------selectedBrand--------', this.selectedBrand);
        console.log('---------itemTypeName--------', this.selectedType);

        this.groupedItems = [];
        this.loadFlag = true;
        this.service.getPartNumberInsightsBybrandandType({ brandName: this.selectedBrand, typeName: this.selectedType }).subscribe({
            next: (rData) => {
                if (rData.status === 'Success' && rData.data) {
                    const rawData = rData.data;
                    const grouped: GroupedItem[] = [];

                    rawData.forEach((item: any) => {
                        const existingGroup = grouped.find(
                            (g) =>
                                g.im_number === item.im_number &&
                                g.brand_name === item.brand_name &&
                                g.unit_name === item.unit_name &&
                                g.attributes === item.attributes
                        );

                        if (existingGroup) {
                            const companyExists = existingGroup.im_co_id.find((c) => c.company_id === item.im_co_id);
                            if (companyExists) {
                                const updatedPurchases = item.purchaseDetails.map((purchase: any) => {
                                    const supplier = this.supplierList.find((s: any) => s.supplierId === purchase.costsheet_supplier);
                                    return {
                                        ...purchase,
                                        supplierDisplayName: supplier ? supplier.supplierDisplayName : 'Unknown Supplier',
                                    };
                                });
                                companyExists.purchases.push(...updatedPurchases);
                            } else {
                                const company = this.companyList.find((c: any) => c.companyId === item.im_co_id);
                                const updatedPurchases = item.purchaseDetails.map((purchase: any) => {
                                    const supplier = this.supplierList.find((s: any) => s.supplierId === purchase.costsheet_supplier);
                                    return {
                                        ...purchase,
                                        supplierDisplayName: supplier ? supplier.supplierDisplayName : 'Unknown Supplier',
                                    };
                                });
                                existingGroup.im_co_id.push({
                                    company_id: item.im_co_id,
                                    company_name: company ? company.companyName || 'Nil' : 'Nil',
                                    purchases: updatedPurchases,
                                    unit_cost: item.unit_cost || 0,
                                });
                            }
                        } else {
                            const company = this.companyList.find((c: any) => c.companyId === item.im_co_id);
                            const updatedPurchases = item.purchaseDetails.map((purchase: any) => {
                                const supplier = this.supplierList.find((s: any) => s.supplierId === purchase.costsheet_supplier);
                                return {
                                    ...purchase,
                                    supplierDisplayName: supplier ? supplier.supplierDisplayName : 'Unknown Supplier',
                                };
                            });
                            grouped.push({
                                im_id: item.im_id,
                                im_number: item.im_number,
                                im_name: item.im_name,
                                brand_name: item.brand_name,
                                unit_name: item.unit_name,
                                attributes: item.attributes,
                                sold_by_last_purchaser: item.salesDetails[0]?.sold_by_last_purchaser,
                                sold_by_others: item.salesDetails[0]?.sold_by_others,
                                first_sale: item.first_sale_date_after_purchase,
                                stock_qty: item.salesDetails[0]?.stock_qty,
                                total_purchase: item.total_purchase,
                                stock_before_purchase: item.stock_before_purchase,
                                stock_after_purchase: item.stock_after_purchase,
                                netsale_before_purchase: item.netsale_before_purchase,
                                netsale_after_purchase: item.netsale_after_purchase,
                                unit_cost: item.unit_cost,
                                im_co_id: [
                                    {
                                        company_id: item.im_co_id,
                                        company_name: company ? company.companyName || 'Nil' : 'Nil',
                                        purchases: updatedPurchases,
                                        unit_cost: item.unit_cost || 0,
                                    },
                                ],
                            });
                        }
                    });

                    grouped.forEach((g) => {
                        g.im_co_id.forEach((c) => {
                            c.purchases.sort((a, b) => new Date(b.purchase_date).getTime() - new Date(a.purchase_date).getTime());
                        });
                    });

                    this.groupedItems = grouped;
                    this.loadFlag = false;
                } else {
                    this.loadFlag = false;
                    this.appService.createToast('No data found or invalid response', 'error');
                }
            },
            error: (err) => {
                this.loadFlag = false;
                this.appService.createToast('Failed to fetch item details', 'error');
            },
        });
    }

    onItemChange($event: any): void {
        const InvoiceNumber = $event.target.value;
        if (this.previousValues !== InvoiceNumber) {
            this.previousValues = InvoiceNumber;
            this.searchSubject.next(InvoiceNumber);
        }
    }
    sortBy(column: string) {
        if (this.sortColumn === column) {
            this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
        } else {
            this.sortColumn = column;
            this.sortDirection = 'asc';
        }

        this.filteredItemList.sort((a: any, b: any) => {
            const valueA = this.getSortValue(a, column);
            const valueB = this.getSortValue(b, column);

            if (valueA < valueB) return this.sortDirection === 'asc' ? -1 : 1;
            if (valueA > valueB) return this.sortDirection === 'asc' ? 1 : -1;
            return 0;
        });
    }
    getSortValue(item: any, column: string): number {
        if (column === 'sale_percentage') {
            if (!item.total_purchase) return 0;
            return Math.min((item.netsale_after_purchase / item.total_purchase) * 100, 100);
        }
        return item[column] ?? 0;
    }
    getSortIcon(column: string): string {
        if (this.sortColumn !== column) return '⇅';
        return this.sortDirection === 'asc' ? '↑' : '↓';
    }

    exportToExcel(): void {
        this.isExporting = true;
        const data = this.filteredItemList.map((item) => {
            const salePercentage =
                item.total_purchase && item.total_purchase !== 0 ? Math.min((item.netsale_after_purchase / item.total_purchase) * 100, 100) : 0;

            return {
                'Part Number': item.im_number,
                'Part Name': item.im_name,
                Brand: item.brand_name,
                Type: item.attributes,
                Unit: item.unit_name,
                'Avg Cost': item.unit_cost,
                'Total Purchased Qty': item.total_purchase,
                'Stock Qty Before Start Date': item.stock_before_purchase,
                'Purchased Qty After End Date': item.stock_after_purchase,
                'Total Sold After Start Date': item.netsale_after_purchase,
                'Current Stock Qty': item.current_stock,
                'Sale %': Number(salePercentage.toFixed(2)),
            };
        });

        const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(data);
        const workbook: XLSX.WorkBook = {
            Sheets: { DATE_RANGE_REPORT: worksheet },
            SheetNames: ['DATE_RANGE_REPORT'],
        };

        const excelBuffer: any = XLSX.write(workbook, {
            bookType: 'xlsx',
            type: 'array',
        });

        this.saveExcelFile(excelBuffer, 'Purchase_Sale_Report');
    }
    private saveExcelFile(buffer: any, fileName: string): void {
        const data: Blob = new Blob([buffer], {
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8',
        });

        saveAs(data, `${fileName}_${new Date().getTime()}.xlsx`);
        this.isExporting = false;
    }

    changeTab(tab: 'INVOICE' | 'PART' | 'DATE_RANGE') {
        this.activeTab = tab;
        this.filteredItemList = this.itemList = [];
        this.invoiceNumber = '';
        this.selectedCostSheet = null;
    }

    getClassInfo(cls: string): ClassInfo {
        if (!cls) return { icon: '', label: 'Unclassified', color: '#9e9e9e' };

        if (cls === 'DEAD') return { icon: '🔴', label: 'High Risk Stock', color: '#d32f2f' };

        const green = ['AF', 'BF', 'CF'];
        const yellow = ['AN', 'BN', 'CN'];
        const orange = ['AS', 'BS', 'CS'];

        if (green.includes(cls)) return { icon: '🟢', label: 'AF,BF,CF', color: '#2e7d32' };

        if (yellow.includes(cls)) return { icon: '🟡', label: 'AN,BN,CN', color: '#f9a825' };

        if (orange.includes(cls)) return { icon: '🟠', label: 'AS,BS,CS', color: '#ef6c00' };

        return { icon: '', label: 'Unclassified', color: '#9e9e9e' };
    }
    copyPart(part: string) {
        console.log('---------part--------', part);
        if (!part) return;

        navigator.clipboard
            .writeText(part)
            .then(() => {
                console.log('Copied:', part);
            })
            .catch(() => {
                const textarea = document.createElement('textarea');
                textarea.value = part;
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand('copy');
                document.body.removeChild(textarea);
            });
    }

    // buildClassSummary() {
    //     const LABELS: Record<ColorBucket, string> = {
    //         GREEN: 'Fast moving & profitable',
    //         YELLOW: 'Needs monitoring',
    //         ORANGE: 'Slow moving / capital blocking',
    //         RED: 'No movement in last year',
    //     };

    //     const COLORS: ColorBucket[] = ['GREEN', 'YELLOW', 'ORANGE', 'RED'];

    //     this.classSummary = COLORS.map((color) => ({
    //         key: color,
    //         label: LABELS[color],
    //         count: 0,
    //         totalPurchasedQty: 0, // ⭐ NEW
    //         totalValue: 0,
    //         remainingQty: 0,
    //         remainingValue: 0,
    //     }));

    //     this.filteredItemList.forEach((item) => {
    //         const color = this.getColorBucket(item.itemasterStockClass);
    //         const card = this.classSummary.find((c) => c.key === color);
    //         if (!card) return;

    //         const purchased = Number(item.total_purchase ?? 0);
    //         const sold = Number(item.netsale_after_purchase ?? 0);
    //         const cost = Number(item.unit_price ?? 0);

    //         card.count++;

    //         // ⭐ TOTAL PURCHASED QTY
    //         card.totalPurchasedQty += purchased;

    //         // ⭐ TOTAL VALUE
    //         card.totalValue += purchased * cost;

    //         // ⭐ REMAINING
    //         const remaining = purchased - sold;
    //         if (remaining > 0) {
    //             card.remainingQty += remaining;
    //             card.remainingValue += remaining * cost;
    //         }
    //     });
    // }
    buildClassSummary() {
    const LABELS: Record<ColorBucket, string> = {
        GREEN: 'Fast moving & profitable',
        YELLOW: 'Needs monitoring',
        ORANGE: 'Slow moving / capital blocking',
        RED: 'No movement in last year',
    };

    const COLORS: ColorBucket[] = ['GREEN', 'YELLOW', 'ORANGE', 'RED'];

    this.classSummary = COLORS.map((color) => ({
        key: color,
        label: LABELS[color],
        count: 0,
        totalPurchasedQty: 0,
        totalValue: 0,
        remainingQty: 0,
        remainingValue: 0,

        // ✅ ADD THESE
        negativeValue: 0,
        negativeQty: 0,
    }));

    this.filteredItemList.forEach((item) => {
        const color = this.getColorBucket(item.itemasterStockClass);
        const card = this.classSummary.find((c) => c.key === color);
        if (!card) return;

        const purchased = Number(item.total_purchase ?? 0);
        const returned = Number(item.stock_after_purchase ?? 0);
        const sold = Number(item.netsale_after_purchase ?? 0);
        const cost = Number(item.unit_price ?? 0);

        card.count++;
        card.totalPurchasedQty += purchased;
        card.totalValue += purchased * cost;

        const remaining = purchased - sold;
        if (remaining > 0) {
            card.remainingQty += remaining;
            card.remainingValue += remaining * cost;
        }

        // 🔴 ADD THIS BLOCK (CRITICAL)
        if ((item.stock_after_purchase || 0) < 0) {
            const value = Number(item.stock_after_purchase) * cost;

            card.negativeValue += value;
            card.negativeQty += returned;
            console.log("----card.negativeValue---",card.negativeValue);
        }
    });

    // ✅ OPTIONAL: Calculate % AFTER loop
    this.classSummary.forEach((card) => {
        card.negativePercentage =
            card.totalValue > 0
                ? (card.negativeValue / card.totalValue) * 100
                : 0;
    });
}
getAllSummary(): ClassSummary {

  const base = this.classSummary || [];

  const total = base.reduce((acc, c) => {

    acc.count += c.count || 0;

    acc.totalPurchasedQty += c.totalPurchasedQty || 0;
    acc.totalSoldQty += c.totalSoldQty || 0;
    acc.remainingQty += c.remainingQty || 0;

    acc.totalValue += c.totalValue || 0;
    acc.remainingValue += c.remainingValue || 0;

    return acc;

  }, {
    key: 'ALL',
    label: 'All Items',

    count: 0,
    totalPurchasedQty: 0,
    totalSoldQty: 0,
    remainingQty: 0,
    totalValue: 0,
    remainingValue: 0
  });

  return total;
}
getDisplaySummary(): ClassSummary[] {

  const all = this.getAllSummary();

  return [
    all,                  // 👈 FIRST CARD
    ...this.classSummary  // 👈 REST
  ];
}
    filterByColor(color: string | null) {
        this.selectedColor = color;

        if (!color) {
            this.filteredItemList = [...this.itemList];
            return;
        }

        this.filteredItemList = this.itemList.filter((i) => this.getColorBucket(i.itemasterStockClass) === color);
    }
    getColorBucket(cls: string): ColorBucket {
        if (!cls) return 'RED';

        if (cls === 'DEAD') return 'RED';

        const green = ['AF', 'BF', 'CF'];
        const yellow = ['AN', 'BN', 'CN'];
        const orange = ['AS', 'BS', 'CS'];

        if (green.includes(cls)) return 'GREEN';
        if (yellow.includes(cls)) return 'YELLOW';
        if (orange.includes(cls)) return 'ORANGE';

        return 'RED';
    }
}
