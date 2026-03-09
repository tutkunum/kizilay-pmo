import { createClient } from '@supabase/supabase-js';

// Supabase configuration
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || 'https://your-project.supabase.co';
const supabaseAnonKey = process.env.REACT_APP_SUPABASE_ANON_KEY || 'your-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Authentication functions
export const auth = {
  // Sign up with email and password
  signUp: async (email, password, metadata = {}) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          display_name: metadata.displayName || email,
          role: metadata.role || 'user',
          ...metadata
        }
      }
    });
    return { data, error };
  },

  // Sign in with email and password
  signIn: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });
    return { data, error };
  },

  // Sign out
  signOut: async () => {
    const { error } = await supabase.auth.signOut();
    return { error };
  },

  // Get current user
  getCurrentUser: async () => {
    const { data: { user }, error } = await supabase.auth.getUser();
    return { user, error };
  },

  // Listen to auth changes
  onAuthStateChange: (callback) => {
    return supabase.auth.onAuthStateChange(callback);
  }
};

// Database functions
export const db = {
  // Projects
  projects: {
    // Get all projects for current user
    getAll: async () => {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });
      return { data, error };
    },

    // Get project by ID
    getById: async (projectId) => {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('id', projectId)
        .single();
      return { data, error };
    },

    // Create new project
    create: async (project) => {
      const { data, error } = await supabase
        .from('projects')
        .insert([project])
        .select()
        .single();
      return { data, error };
    },

    // Update project
    update: async (projectId, updates) => {
      const { data, error } = await supabase
        .from('projects')
        .update(updates)
        .eq('id', projectId)
        .select()
        .single();
      return { data, error };
    },

    // Delete project
    delete: async (projectId) => {
      const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', projectId);
      return { error };
    }
  },

  // Activities
  activities: {
    // Get activities for a project
    getByProject: async (projectId) => {
      const { data, error } = await supabase
        .from('activities')
        .select('*')
        .eq('project_id', projectId)
        .order('id', { ascending: true });
      return { data, error };
    },

    // Create activity
    create: async (activity) => {
      const { data, error } = await supabase
        .from('activities')
        .insert([activity])
        .select()
        .single();
      return { data, error };
    },

    // Update activity
    update: async (activityId, updates) => {
      const { data, error } = await supabase
        .from('activities')
        .update(updates)
        .eq('id', activityId)
        .select()
        .single();
      return { data, error };
    },

    // Delete activity
    delete: async (activityId) => {
      const { error } = await supabase
        .from('activities')
        .delete()
        .eq('id', activityId);
      return { error };
    },

    // Bulk update activities
    bulkUpdate: async (projectId, activities) => {
      const { data, error } = await supabase
        .from('activities')
        .upsert(activities)
        .select();
      return { data, error };
    }
  },

  // Resource assignments
  resourceAssignments: {
    // Get assignments for a project
    getByProject: async (projectId) => {
      const { data, error } = await supabase
        .from('resource_assignments')
        .select('*')
        .eq('project_id', projectId);
      return { data, error };
    },

    // Create assignment
    create: async (assignment) => {
      const { data, error } = await supabase
        .from('resource_assignments')
        .insert([assignment])
        .select()
        .single();
      return { data, error };
    },

    // Update assignment
    update: async (assignmentId, updates) => {
      const { data, error } = await supabase
        .from('resource_assignments')
        .update(updates)
        .eq('id', assignmentId)
        .select()
        .single();
      return { data, error };
    },

    // Delete assignment
    delete: async (assignmentId) => {
      const { error } = await supabase
        .from('resource_assignments')
        .delete()
        .eq('id', assignmentId);
      return { error };
    }
  },

  // Templates
  templates: {
    // Get templates for current user
    getMyTemplates: async () => {
      const { data, error } = await supabase
        .from('templates')
        .select('*')
        .eq('user_id', (await auth.getCurrentUser()).user?.id)
        .order('created_at', { ascending: false });
      return { data, error };
    },

    // Create template
    create: async (template) => {
      const { data, error } = await supabase
        .from('templates')
        .insert([template])
        .select()
        .single();
      return { data, error };
    },

    // Update template
    update: async (templateId, updates) => {
      const { data, error } = await supabase
        .from('templates')
        .update(updates)
        .eq('id', templateId)
        .select()
        .single();
      return { data, error };
    },

    // Delete template
    delete: async (templateId) => {
      const { error } = await supabase
        .from('templates')
        .delete()
        .eq('id', templateId);
      return { error };
    }
  },

  // Project members
  projectMembers: {
    // Get members for a project
    getByProject: async (projectId) => {
      const { data, error } = await supabase
        .from('project_members')
        .select(`
          *,
          user:users(id, email, display_name, role)
        `)
        .eq('project_id', projectId);
      return { data, error };
    },

    // Add member to project
    add: async (projectId, userId, role = 'member') => {
      const { data, error } = await supabase
        .from('project_members')
        .insert([{
          project_id: projectId,
          user_id: userId,
          role
        }])
        .select()
        .single();
      return { data, error };
    },

    // Update member role
    updateRole: async (projectId, userId, role) => {
      const { data, error } = await supabase
        .from('project_members')
        .update({ role })
        .eq('project_id', projectId)
        .eq('user_id', userId)
        .select()
        .single();
      return { data, error };
    },

    // Remove member from project
    remove: async (projectId, userId) => {
      const { error } = await supabase
        .from('project_members')
        .delete()
        .eq('project_id', projectId)
        .eq('user_id', userId);
      return { error };
    }
  }
};

// Real-time subscriptions
export const realtime = {
  // Subscribe to project changes
  subscribeToProject: (projectId, callback) => {
    return supabase
      .channel(`project-${projectId}`)
      .on('postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: 'activities',
          filter: `project_id=eq.${projectId}`
        }, 
        callback
      )
      .subscribe();
  },

  // Subscribe to resource assignments
  subscribeToAssignments: (projectId, callback) => {
    return supabase
      .channel(`assignments-${projectId}`)
      .on('postgres_changes', 
        { 
          event: '*', 
          schema: 'public', 
          table: 'resource_assignments',
          filter: `project_id=eq.${projectId}`
        }, 
        callback
      )
      .subscribe();
  },

  // Unsubscribe from channel
  unsubscribe: (channel) => {
    supabase.removeChannel(channel);
  }
};

// Storage functions for files
export const storage = {
  // Upload file
  uploadFile: async (bucket, path, file) => {
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(path, file);
    return { data, error };
  },

  // Get public URL
  getPublicUrl: (bucket, path) => {
    const { data } = supabase.storage
      .from(bucket)
      .getPublicUrl(path);
    return data.publicUrl;
  },

  // Delete file
  deleteFile: async (bucket, path) => {
    const { error } = await supabase.storage
      .from(bucket)
      .remove([path]);
    return { error };
  }
};

export default supabase;
