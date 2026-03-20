import { useState } from 'react';
import { Card } from '../../components/ui/card';
import { AdminLayout } from '../../components/AdminLayout';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/table';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Input } from '../../components/ui/input';
import { Search, Filter, CheckCircle2, AlertTriangle, Download } from 'lucide-react';
import { ADMIN_CLAIMS_PIPELINE } from '../../lib/mock-data';
import { motion } from 'motion/react';
import { cn } from '../../components/ui/utils';

export default function AdminClaimsPipeline() {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredClaims = ADMIN_CLAIMS_PIPELINE.filter((claim) =>
    claim.workerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    claim.workerId.toLowerCase().includes(searchQuery.toLowerCase()) ||
    claim.zone.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const approvedCount = ADMIN_CLAIMS_PIPELINE.filter((c) => c.status === 'Approved').length;
  const flaggedCount = ADMIN_CLAIMS_PIPELINE.filter((c) => c.status === 'Flagged').length;
  const totalAmount = ADMIN_CLAIMS_PIPELINE.reduce((sum, claim) => sum + claim.amount, 0);

  return (
    <AdminLayout>
      <div className="p-8 space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-semibold mb-2">Claims Pipeline</h1>
            <p className="text-muted-foreground">
              Monitor and review all incoming claims
            </p>
          </div>
          <Button className="gap-2">
            <Download className="w-4 h-4" />
            Export
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Claims</p>
                <p className="text-3xl font-bold">{ADMIN_CLAIMS_PIPELINE.length}</p>
              </div>
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-primary" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Approved</p>
                <p className="text-3xl font-bold">{approvedCount}</p>
              </div>
              <div className="w-12 h-12 bg-accent/10 rounded-xl flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-accent" />
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Flagged</p>
                <p className="text-3xl font-bold">{flaggedCount}</p>
              </div>
              <div className="w-12 h-12 bg-destructive/10 rounded-xl flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-destructive" />
              </div>
            </div>
          </Card>
        </div>

        {/* Filters */}
        <Card className="p-6">
          <div className="flex items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search by worker name, ID, or zone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-input-background border-0"
              />
            </div>
            <Button variant="outline" className="gap-2">
              <Filter className="w-4 h-4" />
              Filters
            </Button>
          </div>
        </Card>

        {/* Claims Table */}
        <Card>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Worker</TableHead>
                  <TableHead>Zone</TableHead>
                  <TableHead>Trigger</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredClaims.map((claim, index) => (
                  <motion.tr
                    key={claim.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="group"
                  >
                    <TableCell>
                      <div>
                        <p className="font-medium">{claim.workerName}</p>
                        <p className="text-sm text-muted-foreground">{claim.workerId}</p>
                      </div>
                    </TableCell>
                    <TableCell>{claim.zone}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{claim.triggerType}</Badge>
                    </TableCell>
                    <TableCell className="font-semibold">₹{claim.amount}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {new Date(claim.timestamp).toLocaleTimeString('en-IN', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </TableCell>
                    <TableCell>
                      {claim.fraudFlag ? (
                        <Badge variant="destructive" className="gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          Flagged
                        </Badge>
                      ) : (
                        <Badge className="bg-accent text-accent-foreground gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          Approved
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm">
                        View
                      </Button>
                    </TableCell>
                  </motion.tr>
                ))}
              </TableBody>
            </Table>
          </div>

          {filteredClaims.length === 0 && (
            <div className="p-12 text-center">
              <p className="text-muted-foreground">No claims found matching your search</p>
            </div>
          )}
        </Card>

        {/* Summary */}
        <Card className="p-6 bg-muted/50">
          <div className="flex items-center justify-between">
            <p className="text-sm">
              Showing {filteredClaims.length} of {ADMIN_CLAIMS_PIPELINE.length} claims
            </p>
            <p className="text-sm font-semibold">
              Total Amount: ₹{totalAmount.toLocaleString('en-IN')}
            </p>
          </div>
        </Card>
      </div>
    </AdminLayout>
  );
}
