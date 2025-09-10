import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { 
  Shield, 
  LogIn, 
  LogOut, 
  Settings, 
  User, 
  AlertTriangle, 
  Monitor, 
  Smartphone,
  X
} from 'lucide-react';

interface ActivityLog {
  id: string;
  action: string;
  resource: string | null;
  details: Record<string, any>;
  ipAddress: string | null;
  userAgent: string | null;
  success: boolean;
  createdAt: string;
}

interface UserSession {
  id: string;
  sessionId: string;
  ipAddress: string | null;
  userAgent: string | null;
  loginMethod: string;
  isActive: boolean;
  lastActivity: string;
  createdAt: string;
  endedAt: string | null;
}

interface UserActivityModalProps {
  children: React.ReactNode;
}

const getActionIcon = (action: string) => {
  switch (action) {
    case 'login':
      return <LogIn className="w-4 h-4 text-green-600" />;
    case 'logout':
      return <LogOut className="w-4 h-4 text-orange-600" />;
    case 'login_failed':
      return <AlertTriangle className="w-4 h-4 text-red-600" />;
    case 'profile_update':
      return <User className="w-4 h-4 text-blue-600" />;
    case 'settings_change':
      return <Settings className="w-4 h-4 text-purple-600" />;
    case 'session_end':
      return <Shield className="w-4 h-4 text-gray-600" />;
    default:
      return <Monitor className="w-4 h-4 text-gray-500" />;
  }
};

const getActionLabel = (action: string, details?: Record<string, any>) => {
  switch (action) {
    case 'login':
      return details?.isNewUser ? 'First Login' : 'Login';
    case 'logout':
      return 'Logout';
    case 'login_failed':
      return 'Login Failed';
    case 'profile_update':
      return 'Profile Updated';
    case 'settings_change':
      return 'Settings Changed';
    case 'session_end':
      return 'Session Ended';
    default:
      return action.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  }
};

const getBadgeVariant = (success: boolean) => {
  return success ? 'default' : 'destructive';
};

const parseUserAgent = (userAgent: string | null) => {
  if (!userAgent) return 'Unknown Device';
  
  if (userAgent.includes('Mobile')) return 'Mobile Device';
  if (userAgent.includes('Tablet')) return 'Tablet';
  if (userAgent.includes('Chrome')) return 'Chrome Browser';
  if (userAgent.includes('Firefox')) return 'Firefox Browser';
  if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) return 'Safari Browser';
  if (userAgent.includes('Edge')) return 'Edge Browser';
  
  return 'Desktop Browser';
};

export function UserActivityModal({ children }: UserActivityModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'activity' | 'sessions'>('activity');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch user activity logs
  const { data: activityData, isLoading: isLoadingActivity } = useQuery({
    queryKey: ['/api/user/activity'],
    enabled: isOpen && activeTab === 'activity',
  });

  // Fetch user sessions
  const { data: sessionsData, isLoading: isLoadingSessions } = useQuery({
    queryKey: ['/api/user/sessions'],
    enabled: isOpen && activeTab === 'sessions',
  });

  const activities: ActivityLog[] = (activityData as any)?.activities || [];
  const sessions: UserSession[] = (sessionsData as any)?.sessions || [];

  const endSessionMutation = useMutation({
    mutationFn: async (sessionId: string) => {
      const response = await apiRequest('POST', `/api/user/sessions/${sessionId}/end`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: 'Session Ended',
        description: 'The session has been successfully terminated.',
      });
      queryClient.invalidateQueries({ queryKey: ['/api/user/sessions'] });
    },
    onError: (error: any) => {
      toast({
        title: 'End Session Failed',
        description: error.message || 'Failed to end session. Please try again.',
        variant: 'destructive',
      });
    },
  });

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-4xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>Account Activity</DialogTitle>
          <DialogDescription>
            View your recent account activity and active sessions.
          </DialogDescription>
        </DialogHeader>

        {/* Tab Navigation */}
        <div className="flex space-x-1 border-b">
          <Button
            variant={activeTab === 'activity' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setActiveTab('activity')}
            data-testid="tab-activity"
            className="rounded-b-none"
          >
            Activity Log
          </Button>
          <Button
            variant={activeTab === 'sessions' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setActiveTab('sessions')}
            data-testid="tab-sessions"
            className="rounded-b-none"
          >
            Active Sessions
          </Button>
        </div>

        <ScrollArea className="flex-1 max-h-96">
          {/* Activity Log Tab */}
          {activeTab === 'activity' && (
            <div className="space-y-4">
              {isLoadingActivity ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full"></div>
                </div>
              ) : activities.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-8">
                    <Monitor className="w-12 h-12 text-muted-foreground mb-4" />
                    <p className="text-muted-foreground text-center">
                      No activity logged yet.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12"></TableHead>
                      <TableHead>Action</TableHead>
                      <TableHead>Details</TableHead>
                      <TableHead>IP Address</TableHead>
                      <TableHead>Device</TableHead>
                      <TableHead className="text-right">Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {activities.map((activity) => (
                      <TableRow key={activity.id} data-testid={`activity-${activity.action}`}>
                        <TableCell className="text-center">
                          {getActionIcon(activity.action)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="font-medium">
                              {getActionLabel(activity.action, activity.details)}
                            </span>
                            <Badge variant={getBadgeVariant(activity.success)}>
                              {activity.success ? 'Success' : 'Failed'}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground text-sm">
                          {activity.details?.provider && (
                            <span>via {activity.details.provider}</span>
                          )}
                          {activity.details?.reason && (
                            <span className="text-red-600">{activity.details.reason}</span>
                          )}
                          {activity.details?.changes && (
                            <span>Changed: {activity.details.changes.join(', ')}</span>
                          )}
                        </TableCell>
                        <TableCell className="font-mono text-sm">
                          {activity.ipAddress || 'Unknown'}
                        </TableCell>
                        <TableCell className="text-sm">
                          {parseUserAgent(activity.userAgent)}
                        </TableCell>
                        <TableCell className="text-right text-sm">
                          {format(new Date(activity.createdAt), 'MMM d, HH:mm')}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>
          )}

          {/* Sessions Tab */}
          {activeTab === 'sessions' && (
            <div className="space-y-4">
              {isLoadingSessions ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full"></div>
                </div>
              ) : sessions.length === 0 ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-8">
                    <Shield className="w-12 h-12 text-muted-foreground mb-4" />
                    <p className="text-muted-foreground text-center">
                      No active sessions found.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-3">
                  {sessions.map((session) => (
                    <Card key={session.id} data-testid={`session-${session.sessionId}`}>
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-muted rounded-full">
                              {parseUserAgent(session.userAgent).includes('Mobile') ? (
                                <Smartphone className="w-4 h-4" />
                              ) : (
                                <Monitor className="w-4 h-4" />
                              )}
                            </div>
                            <div>
                              <CardTitle className="text-sm">
                                {parseUserAgent(session.userAgent)}
                              </CardTitle>
                              <CardDescription className="text-xs">
                                {session.ipAddress || 'Unknown IP'} • {session.loginMethod}
                              </CardDescription>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge variant={session.isActive ? 'default' : 'secondary'}>
                              {session.isActive ? 'Active' : 'Ended'}
                            </Badge>
                            {session.isActive && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => endSessionMutation.mutate(session.sessionId)}
                                disabled={endSessionMutation.isPending}
                                data-testid={`button-end-session-${session.sessionId}`}
                              >
                                <X className="w-3 h-3" />
                              </Button>
                            )}
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <div className="text-sm text-muted-foreground space-y-1">
                          <div className="flex justify-between">
                            <span>Created:</span>
                            <span>{format(new Date(session.createdAt), 'MMM d, yyyy HH:mm')}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Last Activity:</span>
                            <span>{format(new Date(session.lastActivity), 'MMM d, yyyy HH:mm')}</span>
                          </div>
                          {session.endedAt && (
                            <div className="flex justify-between">
                              <span>Ended:</span>
                              <span>{format(new Date(session.endedAt), 'MMM d, yyyy HH:mm')}</span>
                            </div>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}
        </ScrollArea>

        <div className="flex justify-end">
          <Button 
            variant="outline" 
            onClick={() => setIsOpen(false)}
            data-testid="button-close-activity"
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}