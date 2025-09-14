
"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import Image from 'next/image';
import { Heart, MessageCircle, PlusCircle, Sparkles, Upload, ThumbsUp, Send, MoreHorizontal, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/use-auth';
import { generateCommunityPost } from '@/ai/flows/generate-community-post';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { db, storage } from '@/lib/firebase';
import { collection, query, onSnapshot, orderBy, addDoc, doc, updateDoc, arrayUnion, arrayRemove, serverTimestamp, Timestamp, deleteDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { formatDistanceToNow } from 'date-fns';

interface Comment {
    id: string;
    author: {
        name: string;
        uid: string;
    };
    text: string;
    timestamp: Timestamp;
}

interface Post {
    id: string;
    author: {
        name: string;
        avatarUrl: string;
        uid: string;
    };
    timestamp: Timestamp;
    content: string;
    imageUrl?: string;
    likes: number;
    comments: Comment[];
    likedBy: string[];
}

export default function CommunityPage() {
    const [posts, setPosts] = useState<Post[]>([]);
    const [loadingPosts, setLoadingPosts] = useState(true);
    const [newPostContent, setNewPostContent] = useState('');
    const [newPostImage, setNewPostImage] = useState<File | null>(null);
    const [newPostImagePreview, setNewPostImagePreview] = useState<string | null>(null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [aiLoading, setAiLoading] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [openComments, setOpenComments] = useState<Record<string, Comment[]>>({});

    const { user } = useAuth();
    const { toast } = useToast();

    useEffect(() => {
        const postsColRef = collection(db, 'communityPosts');
        const q = query(postsColRef, orderBy('timestamp', 'desc'));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const fetchedPosts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Post));
            setPosts(fetchedPosts);
            setLoadingPosts(false);
        }, (error) => {
            console.error("Error fetching posts:", error);
            toast({ variant: "destructive", title: "Error", description: "Could not fetch community posts." });
            setLoadingPosts(false);
        });

        return () => unsubscribe();
    }, [toast]);
    
    useEffect(() => {
        posts.forEach(post => {
            const commentsColRef = collection(db, 'communityPosts', post.id, 'comments');
            const q = query(commentsColRef, orderBy('timestamp', 'asc'));
            
            const unsubscribe = onSnapshot(q, (snapshot) => {
                const fetchedComments = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Comment));
                setOpenComments(prev => ({...prev, [post.id]: fetchedComments}));
            });
            return () => unsubscribe();
        })
    }, [posts]);


    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            setNewPostImage(selectedFile);
            setNewPostImagePreview(URL.createObjectURL(selectedFile));
        }
    };

    const handleAskAI = async () => {
        setAiLoading(true);
        try {
            const response = await generateCommunityPost();
            setNewPostContent(response.postContent);
        } catch (error) {
            toast({ variant: "destructive", title: "AI Error", description: "Could not generate post content." });
        } finally {
            setAiLoading(false);
        }
    };

    const handleCreatePost = async () => {
        if (!newPostContent.trim() || !user) return;
        
        setIsUploading(true);
        try {
            let imageUrl: string | undefined = undefined;
            if (newPostImage) {
                const storageRef = ref(storage, `community/${user.uid}/${newPostImage.name}_${Date.now()}`);
                const snapshot = await uploadBytes(storageRef, newPostImage);
                imageUrl = await getDownloadURL(snapshot.ref);
            }

            const postData: any = {
                author: {
                    name: user.name,
                    avatarUrl: user.avatarUrl || '',
                    uid: user.uid,
                },
                timestamp: serverTimestamp(),
                content: newPostContent,
                likes: 0,
                likedBy: [],
            };

            if (imageUrl) {
                postData.imageUrl = imageUrl;
            }

            await addDoc(collection(db, 'communityPosts'), postData);

            setNewPostContent('');
            setNewPostImage(null);
            setNewPostImagePreview(null);
            setIsDialogOpen(false);
        } catch (error) {
            console.error("Error creating post:", error);
            toast({ variant: "destructive", title: "Error", description: "Could not create post." });
        } finally {
            setIsUploading(false);
        }
    };
    
    const handleDeletePost = async (postId: string) => {
        try {
            await deleteDoc(doc(db, 'communityPosts', postId));
            toast({ title: 'Success', description: 'Post has been deleted.' });
        } catch (error) {
            console.error("Error deleting post:", error);
            toast({ variant: "destructive", title: "Error", description: "Could not delete post." });
        }
    };

    const handleLike = async (postId: string) => {
        if (!user) return;
        const postRef = doc(db, 'communityPosts', postId);
        const post = posts.find(p => p.id === postId);
        if (!post) return;

        if (post.likedBy.includes(user.uid)) {
            await updateDoc(postRef, {
                likes: post.likes - 1,
                likedBy: arrayRemove(user.uid),
            });
        } else {
            await updateDoc(postRef, {
                likes: post.likes + 1,
                likedBy: arrayUnion(user.uid),
            });
        }
    };
    
    const handleComment = async (postId: string, commentText: string) => {
        if (!commentText.trim() || !user) return;
        
        const commentsColRef = collection(db, 'communityPosts', postId, 'comments');
        await addDoc(commentsColRef, {
            author: { name: user.name, uid: user.uid },
            text: commentText,
            timestamp: serverTimestamp(),
        });
    };

    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight font-headline bg-clip-text text-transparent bg-gradient-to-br from-primary to-green-300">Community Hub</h1>
                    <p className="text-muted-foreground">Share stories and connect with other pet lovers.</p>
                </div>
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <PlusCircle className="mr-2 h-4 w-4" /> Create Post
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Share something with the community</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                            <Textarea 
                                placeholder="What's on your mind? Or let AI inspire you!"
                                value={newPostContent}
                                onChange={(e) => setNewPostContent(e.target.value)}
                                rows={5}
                            />
                             <div className="flex flex-col items-center justify-center w-full p-6 border-2 border-dashed rounded-lg border-border">
                                {newPostImagePreview ? (
                                    <Image src={newPostImagePreview} alt="Pet preview" width={150} height={150} className="object-cover rounded-lg aspect-square" />
                                ) : (
                                    <Upload className="w-12 h-12 text-muted-foreground" />
                                )}
                                <Input id="picture-prof" type="file" accept="image/*" onChange={handleFileChange} className="mt-4" />
                            </div>
                        </div>
                        <DialogFooter className="sm:justify-between gap-2">
                             <Button onClick={handleAskAI} variant="outline" disabled={aiLoading || isUploading}>
                                {aiLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                                Ask AI
                            </Button>
                            <Button onClick={handleCreatePost} disabled={isUploading}>
                                {isUploading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Sharing...</> : 'Share Post'}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
            
            {loadingPosts ? (
                 <div className="text-center">
                    <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary"/>
                    <p className="text-muted-foreground">Loading posts...</p>
                </div>
            ) : posts.length === 0 ? (
                <div className="text-center text-muted-foreground">
                    <p>No posts yet. Be the first to share something!</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {posts.map(post => (
                        <Card key={post.id} className="shadow-lg overflow-hidden flex flex-col">
                            <CardHeader className="flex flex-row items-center gap-4 p-4">
                               <Avatar>
                                    <AvatarImage src={post.author.avatarUrl} alt={post.author.name} />
                                    <AvatarFallback>{post.author.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div className="flex-1">
                                    <CardTitle className="text-base">{post.author.name}</CardTitle>
                                </div>
                                {user && user.uid === post.author.uid && (
                                    <AlertDialog>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <AlertDialogTrigger asChild>
                                                    <DropdownMenuItem className="text-destructive">
                                                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                                                    </DropdownMenuItem>
                                                </AlertDialogTrigger>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                        <AlertDialogContent>
                                            <AlertDialogHeader>
                                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                <AlertDialogDescription>
                                                    This action cannot be undone. This will permanently delete your post.
                                                </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                <AlertDialogAction onClick={() => handleDeletePost(post.id)} className="bg-destructive hover:bg-destructive/90">
                                                    Delete
                                                </AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                )}
                            </CardHeader>
                            <CardContent className="px-4 pb-4 space-y-4 flex-1">
                                <p className="text-sm">{post.content}</p>
                                {post.imageUrl && (
                                    <Image 
                                        src={post.imageUrl}
                                        alt="Post image"
                                        width={400}
                                        height={300}
                                        className="rounded-lg object-cover w-full aspect-video"
                                    />
                                )}
                            </CardContent>
                            <CardFooter className="bg-secondary/50 p-2 flex flex-col items-start gap-2 text-sm">
                                <div className="flex items-center justify-between w-full px-2">
                                    <div className="flex items-center gap-4">
                                         <Button variant="ghost" size="sm" className="flex items-center gap-2" onClick={() => handleLike(post.id)}>
                                            <ThumbsUp className={cn("h-4 w-4", user && post.likedBy.includes(user.uid) && "text-primary fill-primary")} /> {post.likes}
                                        </Button>
                                        <Button variant="ghost" size="sm" className="flex items-center gap-2">
                                            <MessageCircle className="h-4 w-4"/> {openComments[post.id]?.length || 0}
                                        </Button>
                                    </div>
                                    <span className="text-xs text-muted-foreground">
                                        {post.timestamp ? formatDistanceToNow(post.timestamp.toDate(), { addSuffix: true }) : 'Just now'}
                                    </span>
                                </div>
                                 <div className="w-full px-2 pt-2 space-y-2">
                                    {(openComments[post.id] || []).map((comment) => (
                                         <div key={comment.id} className="text-xs bg-background/50 p-2 rounded-md">
                                            <span className="font-semibold">{comment.author.name}: </span>
                                            <span>{comment.text}</span>
                                        </div>
                                    ))}
                                    <form
                                        className="flex items-center gap-2 w-full"
                                        onSubmit={(e) => {
                                            e.preventDefault();
                                            const input = e.currentTarget.elements.namedItem('comment') as HTMLInputElement;
                                            handleComment(post.id, input.value);
                                            input.value = '';
                                        }}
                                    >
                                        <Input name="comment" placeholder="Add a comment..." className="h-8 text-xs" />
                                        <Button type="submit" size="icon" className="h-8 w-8">
                                            <Send className="h-3 w-3" />
                                        </Button>
                                    </form>
                                </div>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}

    

    

    