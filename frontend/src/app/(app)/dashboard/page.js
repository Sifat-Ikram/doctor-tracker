"use client";

import Link from "next/link";
import {
  AlertTriangle,
  RefreshCw,
  Stethoscope,
  UserCheck,
  UserX,
  Users,
} from "lucide-react";
import PageHeader from "@/components/ui/PageHeader";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import EmptyState from "@/components/ui/EmptyState";
import { ChartSkeleton, StatCardsSkeleton } from "@/components/ui/Skeleton";
import StatCard from "@/components/dashboard/StatCard";
import ChartCard from "@/components/dashboard/ChartCard";
import PatientsPerDoctorChart from "@/components/dashboard/PatientsPerDoctorChart";
import PatientsByMonthChart from "@/components/dashboard/PatientsByMonthChart";
import ConditionPieChart from "@/components/dashboard/ConditionPieChart";
import RecentPatients from "@/components/dashboard/RecentPatients";
import { useDashboard } from "@/hooks/useDashboard";
import { getErrorMessage } from "@/lib/api";
import { formatNumber } from "@/lib/utils";

const HEADER_DESCRIPTION = "A live snapshot of your doctors, patients and care activity.";

export default function DashboardPage() {
  const { data, isLoading, isError, error, isFetching, refetch } = useDashboard();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Overview" title="Dashboard" description={HEADER_DESCRIPTION} />
        <StatCardsSkeleton />
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <ChartSkeleton className="xl:col-span-2" />
          <ChartSkeleton />
          <ChartSkeleton className="xl:col-span-2" />
          <ChartSkeleton />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Overview" title="Dashboard" description={HEADER_DESCRIPTION} />
        <Card>
          <EmptyState
            icon={AlertTriangle}
            title="Could not load the dashboard"
            description={getErrorMessage(error)}
            action={
              <Button variant="secondary" onClick={() => refetch()}>
                Try again
              </Button>
            }
          />
        </Card>
      </div>
    );
  }

  const { totals, patientsPerDoctor, patientsByMonth, conditionBreakdown, recentPatients } = data;
  const activeRate = totals.patients
    ? Math.round((totals.activePatients / totals.patients) * 100)
    : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Overview"
        title="Dashboard"
        description={HEADER_DESCRIPTION}
        actions={
          <Button variant="secondary" onClick={() => refetch()}>
            <RefreshCw className={`h-4 w-4 ${isFetching ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        }
      />

      {/* Key numbers */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total doctors"
          value={formatNumber(totals.doctors)}
          hint={`${totals.averagePatientsPerDoctor} avg patients per doctor`}
          icon={Stethoscope}
          tone="teal"
        />
        <StatCard
          label="Total patients"
          value={formatNumber(totals.patients)}
          hint={`${formatNumber(totals.patientsThisMonth)} added this month`}
          icon={Users}
          tone="sky"
        />
        <StatCard
          label="Active patients"
          value={formatNumber(totals.activePatients)}
          hint={`${activeRate}% of all patients`}
          icon={UserCheck}
          tone="emerald"
        />
        <StatCard
          label="Cancelled patients"
          value={formatNumber(totals.cancelledPatients)}
          hint="Unassigned after their doctor was deleted"
          icon={UserX}
          tone="rose"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <ChartCard
          className="xl:col-span-2"
          title="Patients per doctor"
          description="Top 8 doctors by number of patients"
        >
          <PatientsPerDoctorChart data={patientsPerDoctor} />
        </ChartCard>

        <ChartCard title="Patients by condition" description="Share of patients per condition">
          <ConditionPieChart data={conditionBreakdown} />
        </ChartCard>

        <ChartCard
          className="xl:col-span-2"
          title="New patients per month"
          description="Patient registrations over the last 6 months"
        >
          <PatientsByMonthChart data={patientsByMonth} />
        </ChartCard>

        <ChartCard
          title="Recent patients"
          description="The 5 newest patient records"
          action={
            <Link
              href="/patients"
              className="cursor-pointer text-xs font-medium text-teal-700 underline-offset-2 hover:underline"
            >
              View all
            </Link>
          }
        >
          <RecentPatients patients={recentPatients} />
        </ChartCard>
      </div>
    </div>
  );
}
